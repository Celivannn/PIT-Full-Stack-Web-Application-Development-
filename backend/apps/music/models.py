import os
from django.db import models
from django.contrib.auth.models import User

def playlist_cover_path(instance, filename):
    """Generate file path for new playlist cover image"""
    # Get file extension
    ext = filename.split('.')[-1]
    # Clean the playlist name for filename
    clean_name = ''.join(e for e in instance.name if e.isalnum() or e == ' ')
    clean_name = clean_name.replace(' ', '_')[:30]
    # Create filename: user_id_playlist_name_timestamp.ext
    timestamp = instance.created_at.strftime('%Y%m%d_%H%M%S') if instance.created_at else 'new'
    filename = f"user_{instance.user.id}_{clean_name}_{timestamp}.{ext}"
    return os.path.join('playlist_covers', filename)

class Favorite(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='favorites')
    spotify_track_id = models.CharField(max_length=100)
    track_name = models.CharField(max_length=200)
    artist_name = models.CharField(max_length=200)
    album_name = models.CharField(max_length=200, blank=True)
    album_image_url = models.URLField(max_length=500, blank=True)
    preview_url = models.URLField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'spotify_track_id']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.track_name} - {self.artist_name}"

class Playlist(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='playlists')
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    # Image upload field
    cover_image = models.ImageField(upload_to=playlist_cover_path, blank=True, null=True)
    # Keep URL field for fallback
    cover_image_url = models.URLField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ['user', 'name']

    def __str__(self):
        return f"{self.name} - {self.user.username}"
    
    def get_cover_url(self):
        """Get cover image URL (uploaded file or URL)"""
        if self.cover_image:
            return self.cover_image.url
        return self.cover_image_url
    
    def delete(self, *args, **kwargs):
        # Delete the image file when playlist is deleted
        if self.cover_image:
            self.cover_image.delete(save=False)
        super().delete(*args, **kwargs)

class PlaylistTrack(models.Model):
    playlist = models.ForeignKey(Playlist, on_delete=models.CASCADE, related_name='tracks')
    track_id = models.CharField(max_length=100)
    track_name = models.CharField(max_length=200)
    artist_name = models.CharField(max_length=200)
    album_name = models.CharField(max_length=200, blank=True)
    album_image_url = models.URLField(max_length=500, blank=True)
    preview_url = models.URLField(max_length=500, blank=True, null=True)
    added_at = models.DateTimeField(auto_now_add=True)
    position = models.IntegerField(default=0)

    class Meta:
        ordering = ['position', 'added_at']
        unique_together = ['playlist', 'track_id']

    def __str__(self):
        return f"{self.track_name} in {self.playlist.name}"