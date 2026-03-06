import base64
import requests
from django.conf import settings
import json
import time
from datetime import datetime, timedelta

# Global token cache to avoid getting new tokens for every request
_token_cache = {
    'token': None,
    'expires_at': None
}

class SpotifyAPI:
    def __init__(self, user):
        self.user = user
        self.base_url = 'https://api.spotify.com/v1'
        self.client_id = settings.SPOTIFY_CLIENT_ID
        self.client_secret = settings.SPOTIFY_CLIENT_SECRET
        self.token = self.get_cached_token()
    
    def get_cached_token(self):
        """Get token from cache or request a new one"""
        global _token_cache
        
        # Check if we have a valid cached token
        if _token_cache['token'] and _token_cache['expires_at']:
            if datetime.now() < _token_cache['expires_at']:
                print("✅ Using cached Spotify token")
                return _token_cache['token']
        
        # Get new token
        token = self.get_access_token()
        if token:
            # Cache for 50 minutes (tokens expire in 60)
            _token_cache['token'] = token
            _token_cache['expires_at'] = datetime.now() + timedelta(minutes=50)
        
        return token
    
    def get_access_token(self):
        """Get Spotify access token using client credentials"""
        if not self.client_id or not self.client_secret:
            print("❌ ERROR: Spotify credentials not configured")
            return None
            
        auth_string = f"{self.client_id}:{self.client_secret}"
        auth_bytes = auth_string.encode('utf-8')
        auth_base64 = base64.b64encode(auth_bytes).decode('utf-8')
        
        url = 'https://accounts.spotify.com/api/token'
        headers = {
            'Authorization': f'Basic {auth_base64}',
            'Content-Type': 'application/x-www-form-urlencoded'
        }
        data = {'grant_type': 'client_credentials'}
        
        try:
            print("🔄 Requesting new Spotify token...")
            response = requests.post(url, headers=headers, data=data, timeout=10)
            print(f"📡 Token response status: {response.status_code}")
            
            if response.status_code == 200:
                token_data = response.json()
                token = token_data.get('access_token')
                print("✅ Successfully got new Spotify token")
                return token
            else:
                print(f"❌ Token error: {response.text}")
                return None
        except Exception as e:
            print(f"❌ Token exception: {e}")
            return None
    
    def search_tracks(self, query, limit=10):
        """Search for tracks on Spotify with rate limiting"""
        
        # Add a small delay to prevent rate limiting
        time.sleep(0.5)
        
        if not self.token:
            self.token = self.get_cached_token()
            if not self.token:
                return {'error': 'Could not get Spotify token'}
        
        headers = {
            'Authorization': f'Bearer {self.token}'
        }
        
        # Try different market parameters
        markets = ['US', 'PH', 'GB', 'JP', 'ES', 'FR', 'DE', None]
        
        for market in markets:
            params = {
                'q': query,
                'type': 'track',
                'limit': limit
            }
            if market:
                params['market'] = market
            
            try:
                print(f"🔍 Searching Spotify for: {query} (market: {market if market else 'none'})")
                response = requests.get(
                    f'{self.base_url}/search',
                    headers=headers,
                    params=params,
                    timeout=10
                )
                
                print(f"📡 Search response status: {response.status_code}")
                
                if response.status_code == 200:
                    if not response.text:
                        print("⚠️ Empty response from Spotify")
                        continue
                    
                    try:
                        data = response.json()
                    except json.JSONDecodeError as e:
                        print(f"❌ JSON decode error: {e}")
                        continue
                    
                    tracks = data.get('tracks', {}).get('items', [])
                    print(f"✅ Found {len(tracks)} tracks with market={market}")
                    
                    if tracks:
                        formatted_tracks = []
                        for track in tracks:
                            album_image = None
                            if track.get('album') and track['album'].get('images'):
                                images = track['album']['images']
                                if images and len(images) > 0:
                                    album_image = images[0].get('url')
                            
                            artists = []
                            artist_names = ""
                            if track.get('artists'):
                                artists = [artist.get('name', 'Unknown') for artist in track['artists']]
                                artist_names = ', '.join(artists)
                            
                            formatted_tracks.append({
                                'id': track.get('id', ''),
                                'name': track.get('name', 'Unknown'),
                                'artists': artists,
                                'artist_names': artist_names,
                                'album': track.get('album', {}).get('name', 'Unknown'),
                                'album_image': album_image,
                                'preview_url': track.get('preview_url'),
                                'duration_ms': track.get('duration_ms', 0),
                                'spotify_url': track.get('external_urls', {}).get('spotify', ''),
                                'popularity': track.get('popularity', 0)
                            })
                        
                        return formatted_tracks
                    
                elif response.status_code == 401:
                    # Token expired - clear cache and retry once
                    print("🔄 Token expired, refreshing...")
                    global _token_cache
                    _token_cache['token'] = None
                    self.token = self.get_cached_token()
                    if self.token:
                        # Retry once with new token
                        return self.search_tracks(query, limit)
                    else:
                        return {'error': 'Failed to refresh Spotify token'}
                        
                elif response.status_code == 403:
                    print(f"❌ 403 Error with market={market}, trying next market...")
                    continue
                    
                elif response.status_code == 429:
                    print("⏱️ Rate limited by Spotify, waiting 2 seconds...")
                    time.sleep(2)
                    continue
                    
                else:
                    print(f"❌ Search failed with status {response.status_code} for market={market}")
                    
            except requests.exceptions.Timeout:
                print(f"⏱️ Search timeout for market={market}")
                continue
            except Exception as e:
                print(f"❌ Search exception for market={market}: {e}")
                continue
        
        return {'error': 'All search attempts failed. Please check your Spotify API configuration.'}