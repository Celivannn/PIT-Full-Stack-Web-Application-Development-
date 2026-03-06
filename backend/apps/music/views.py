from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404
from django.db import models
from .models import Favorite, Playlist, PlaylistTrack
from .serializers import (
    FavoriteSerializer, PlaylistSerializer, PlaylistDetailSerializer,
    PlaylistTrackSerializer, AddTrackToPlaylistSerializer
)
from .deezer import DeezerAPI

# ============ FAVORITES ============
class FavoriteListView(generics.ListCreateAPIView):
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class FavoriteDetailView(generics.DestroyAPIView):
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)

# ============ PLAYLISTS ============
class PlaylistListView(generics.ListCreateAPIView):
    """List all playlists for current user or create new playlist"""
    serializer_class = PlaylistSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]  # Support file upload
    
    def get_queryset(self):
        return Playlist.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class PlaylistDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Get, update or delete a specific playlist"""
    serializer_class = PlaylistDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]  # Support file upload
    
    def get_queryset(self):
        return Playlist.objects.filter(user=self.request.user)
    
    def perform_destroy(self, instance):
        # Delete the cover image file if it exists
        if instance.cover_image:
            instance.cover_image.delete(save=False)
        instance.delete()

class PlaylistTracksView(APIView):
    """Get all tracks in a playlist"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, playlist_id):
        playlist = get_object_or_404(Playlist, id=playlist_id, user=request.user)
        tracks = playlist.tracks.all()
        serializer = PlaylistTrackSerializer(tracks, many=True)
        return Response(serializer.data)

class AddTrackToPlaylistView(APIView):
    """Add a track to a playlist"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, playlist_id):
        try:
            playlist = get_object_or_404(Playlist, id=playlist_id, user=request.user)
            
            print(f"📥 Adding track to playlist {playlist_id}: {request.data}")
            
            serializer = AddTrackToPlaylistSerializer(data=request.data)
            if serializer.is_valid():
                # Check if track already exists
                if PlaylistTrack.objects.filter(
                    playlist=playlist, 
                    track_id=serializer.validated_data['track_id']
                ).exists():
                    return Response(
                        {'error': 'Track already exists in playlist'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                # Get the highest position to add at the end
                last_position = playlist.tracks.aggregate(models.Max('position'))['position__max']
                position = (last_position or 0) + 1
                
                track = PlaylistTrack.objects.create(
                    playlist=playlist,
                    track_id=serializer.validated_data['track_id'],
                    track_name=serializer.validated_data['track_name'],
                    artist_name=serializer.validated_data['artist_name'],
                    album_name=serializer.validated_data.get('album_name', ''),
                    album_image_url=serializer.validated_data.get('album_image_url', ''),
                    preview_url=serializer.validated_data.get('preview_url'),
                    position=position
                )
                
                print(f"✅ Track added to playlist {playlist_id}")
                
                return Response(
                    PlaylistTrackSerializer(track).data,
                    status=status.HTTP_201_CREATED
                )
            else:
                print(f"❌ Serializer errors: {serializer.errors}")
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            print(f"❌ Error in AddTrackToPlaylistView: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response(
                {'error': f'Server error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class RemoveTrackFromPlaylistView(APIView):
    """Remove a track from a playlist"""
    permission_classes = [permissions.IsAuthenticated]
    
    def delete(self, request, playlist_id, track_id):
        playlist = get_object_or_404(Playlist, id=playlist_id, user=request.user)
        
        try:
            track = PlaylistTrack.objects.get(playlist=playlist, id=track_id)
            track.delete()
            
            # Reorder remaining tracks
            remaining_tracks = playlist.tracks.all()
            for i, t in enumerate(remaining_tracks):
                t.position = i + 1
                t.save()
            
            return Response(status=status.HTTP_204_NO_CONTENT)
        except PlaylistTrack.DoesNotExist:
            return Response(
                {'error': 'Track not found in playlist'},
                status=status.HTTP_404_NOT_FOUND
            )

class ReorderPlaylistTracksView(APIView):
    """Reorder tracks in a playlist"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, playlist_id):
        playlist = get_object_or_404(Playlist, id=playlist_id, user=request.user)
        
        track_order = request.data.get('track_order', [])
        if not track_order:
            return Response(
                {'error': 'track_order list required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        for i, track_id in enumerate(track_order):
            PlaylistTrack.objects.filter(
                playlist=playlist, 
                id=track_id
            ).update(position=i + 1)
        
        return Response({'message': 'Tracks reordered successfully'})

# ============ SEARCH ============
class SearchTracksView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        query = request.query_params.get('q', '')
        
        if not query:
            return Response(
                {'error': 'Query parameter required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        deezer = DeezerAPI(request.user)
        results = deezer.search_tracks(query)
        
        if isinstance(results, dict) and 'error' in results:
            return Response(results, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(results)