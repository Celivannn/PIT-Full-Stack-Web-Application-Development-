from django.contrib import admin
from .models import Favorite, Playlist, PlaylistTrack

@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ('track_name', 'artist_name', 'user', 'created_at')
    list_filter = ('created_at', 'user')
    search_fields = ('track_name', 'artist_name', 'user__username')

@admin.register(Playlist)
class PlaylistAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'created_at', 'updated_at')
    list_filter = ('created_at', 'user')
    search_fields = ('name', 'description', 'user__username')
    readonly_fields = ('get_cover_url',)

@admin.register(PlaylistTrack)
class PlaylistTrackAdmin(admin.ModelAdmin):
    list_display = ('track_name', 'artist_name', 'playlist', 'added_at', 'position')
    list_filter = ('added_at', 'playlist')
    search_fields = ('track_name', 'artist_name')