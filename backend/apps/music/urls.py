from django.urls import path
from . import views

urlpatterns = [
    # Favorites
    path('favorites/', views.FavoriteListView.as_view(), name='favorite-list'),
    path('favorites/<int:pk>/', views.FavoriteDetailView.as_view(), name='favorite-detail'),
    
    # Playlists
    path('playlists/', views.PlaylistListView.as_view(), name='playlist-list'),
    path('playlists/<int:pk>/', views.PlaylistDetailView.as_view(), name='playlist-detail'),
    path('playlists/<int:playlist_id>/tracks/', views.PlaylistTracksView.as_view(), name='playlist-tracks'),
    path('playlists/<int:playlist_id>/add-track/', views.AddTrackToPlaylistView.as_view(), name='add-track'),
    path('playlists/<int:playlist_id>/remove-track/<int:track_id>/', 
         views.RemoveTrackFromPlaylistView.as_view(), name='remove-track'),
    path('playlists/<int:playlist_id>/reorder/', 
         views.ReorderPlaylistTracksView.as_view(), name='reorder-tracks'),
    
    # Search
    path('search/', views.SearchTracksView.as_view(), name='search-tracks'),
]