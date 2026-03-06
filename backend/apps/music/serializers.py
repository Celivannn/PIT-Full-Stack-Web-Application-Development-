from rest_framework import serializers
from .models import Favorite, Playlist, PlaylistTrack

class FavoriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Favorite
        fields = ['id', 'spotify_track_id', 'track_name', 'artist_name', 
                 'album_name', 'album_image_url', 'preview_url', 'created_at']
        read_only_fields = ['id', 'created_at']

class PlaylistTrackSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlaylistTrack
        fields = ['id', 'track_id', 'track_name', 'artist_name', 'album_name', 
                 'album_image_url', 'preview_url', 'added_at', 'position']
        read_only_fields = ['id', 'added_at']

class PlaylistSerializer(serializers.ModelSerializer):
    tracks = PlaylistTrackSerializer(many=True, read_only=True)
    track_count = serializers.IntegerField(source='tracks.count', read_only=True)
    cover_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Playlist
        fields = ['id', 'name', 'description', 'cover_image', 'cover_image_url', 
                 'cover_url', 'created_at', 'updated_at', 'tracks', 'track_count']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_cover_url(self, obj):
        return obj.get_cover_url()

class PlaylistDetailSerializer(serializers.ModelSerializer):
    tracks = PlaylistTrackSerializer(many=True, read_only=True)
    cover_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Playlist
        fields = ['id', 'name', 'description', 'cover_image', 'cover_image_url', 
                 'cover_url', 'created_at', 'updated_at', 'tracks']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_cover_url(self, obj):
        return obj.get_cover_url()

class AddTrackToPlaylistSerializer(serializers.Serializer):
    track_id = serializers.CharField()
    track_name = serializers.CharField()
    artist_name = serializers.CharField()
    album_name = serializers.CharField(required=False, allow_blank=True, default='')
    album_image_url = serializers.URLField(required=False, allow_blank=True, default='')
    preview_url = serializers.URLField(required=False, allow_null=True, default=None)
    position = serializers.IntegerField(required=False, default=0)