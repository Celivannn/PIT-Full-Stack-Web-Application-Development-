import requests
import time

class DeezerAPI:
    def __init__(self, user):
        self.user = user
        self.base_url = 'https://api.deezer.com'
    
    def search_tracks(self, query, limit=10):
        """Search for tracks on Deezer - NO API KEY NEEDED!"""
        try:
            print(f"🔍 Searching Deezer for: {query}")
            
            # Simple public endpoint - no authentication!
            url = f"{self.base_url}/search"
            params = {
                'q': query,
                'limit': limit
            }
            
            # Add a small delay to be nice to the API
            time.sleep(0.3)
            
            response = requests.get(url, params=params, timeout=10)
            print(f"📡 Deezer response status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                tracks = data.get('data', [])
                print(f"✅ Found {len(tracks)} tracks")
                
                formatted_tracks = []
                for track in tracks:
                    # Get album image (different sizes available)
                    album_image = None
                    if track.get('album'):
                        album_image = track['album'].get('cover_medium') or \
                                     track['album'].get('cover') or \
                                     track['album'].get('cover_small')
                    
                    # Get artist name
                    artist_name = track.get('artist', {}).get('name', 'Unknown')
                    
                    formatted_tracks.append({
                        'id': str(track.get('id', '')),
                        'name': track.get('title', 'Unknown'),
                        'artists': [artist_name],
                        'artist_names': artist_name,
                        'album': track.get('album', {}).get('title', 'Unknown'),
                        'album_image': album_image,
                        'preview_url': track.get('preview'),  # 30-second preview!
                        'duration_ms': track.get('duration', 0) * 1000,  # Convert seconds to ms
                        'spotify_url': track.get('link'),  # Deezer link
                        'popularity': track.get('rank', 0)
                    })
                
                return formatted_tracks
            elif response.status_code == 400:
                return {'error': 'Bad request. Check your search query.'}
            elif response.status_code == 404:
                return {'error': 'Deezer endpoint not found.'}
            elif response.status_code == 500:
                return {'error': 'Deezer server error. Try again later.'}
            else:
                return {'error': f'Deezer search failed: {response.status_code}'}
                
        except requests.exceptions.Timeout:
            print("⏱️ Deezer API timeout")
            return {'error': 'Deezer API timeout. Try again.'}
        except requests.exceptions.ConnectionError:
            print("🔌 Connection error to Deezer")
            return {'error': 'Could not connect to Deezer API. Check your internet.'}
        except Exception as e:
            print(f"❌ Deezer exception: {e}")
            return {'error': f'Search exception: {str(e)}'}
    
    def get_track(self, track_id):
        """Get a specific track by ID"""
        try:
            url = f"{self.base_url}/track/{track_id}"
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                track = response.json()
                artist_name = track.get('artist', {}).get('name', 'Unknown')
                album_image = track.get('album', {}).get('cover_medium')
                
                return {
                    'id': str(track.get('id', '')),
                    'name': track.get('title', 'Unknown'),
                    'artists': [artist_name],
                    'artist_names': artist_name,
                    'album': track.get('album', {}).get('title', 'Unknown'),
                    'album_image': album_image,
                    'preview_url': track.get('preview'),
                    'duration_ms': track.get('duration', 0) * 1000,
                    'spotify_url': track.get('link'),
                    'popularity': track.get('rank', 0)
                }
            else:
                return {'error': f'Failed to get track: {response.status_code}'}
        except Exception as e:
            return {'error': f'Track exception: {str(e)}'}
    
    def get_album_tracks(self, album_id, limit=10):
        """Get tracks from an album"""
        try:
            url = f"{self.base_url}/album/{album_id}/tracks"
            params = {'limit': limit}
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                tracks = data.get('data', [])
                
                formatted_tracks = []
                for track in tracks:
                    artist_name = track.get('artist', {}).get('name', 'Unknown')
                    formatted_tracks.append({
                        'id': str(track.get('id', '')),
                        'name': track.get('title', 'Unknown'),
                        'artists': [artist_name],
                        'artist_names': artist_name,
                        'preview_url': track.get('preview'),
                        'duration_ms': track.get('duration', 0) * 1000,
                    })
                
                return formatted_tracks
            else:
                return {'error': f'Failed to get album tracks: {response.status_code}'}
        except Exception as e:
            return {'error': f'Album tracks exception: {str(e)}'}
    
    def get_artist_top(self, artist_id, limit=5):
        """Get top tracks from an artist"""
        try:
            url = f"{self.base_url}/artist/{artist_id}/top"
            params = {'limit': limit}
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                tracks = data.get('data', [])
                
                formatted_tracks = []
                for track in tracks:
                    artist_name = track.get('artist', {}).get('name', 'Unknown')
                    formatted_tracks.append({
                        'id': str(track.get('id', '')),
                        'name': track.get('title', 'Unknown'),
                        'artists': [artist_name],
                        'artist_names': artist_name,
                        'preview_url': track.get('preview'),
                        'duration_ms': track.get('duration', 0) * 1000,
                    })
                
                return formatted_tracks
            else:
                return {'error': f'Failed to get artist top: {response.status_code}'}
        except Exception as e:
            return {'error': f'Artist top exception: {str(e)}'}
    
    def get_charts(self, limit=10):
        """Get trending tracks"""
        try:
            url = f"{self.base_url}/chart/0/tracks"
            params = {'limit': limit}
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                tracks = data.get('data', [])
                
                formatted_tracks = []
                for track in tracks:
                    artist_name = track.get('artist', {}).get('name', 'Unknown')
                    album_image = track.get('album', {}).get('cover_medium')
                    
                    formatted_tracks.append({
                        'id': str(track.get('id', '')),
                        'name': track.get('title', 'Unknown'),
                        'artists': [artist_name],
                        'artist_names': artist_name,
                        'album': track.get('album', {}).get('title', 'Unknown'),
                        'album_image': album_image,
                        'preview_url': track.get('preview'),
                        'duration_ms': track.get('duration', 0) * 1000,
                        'spotify_url': track.get('link'),
                        'popularity': track.get('rank', 0)
                    })
                
                return formatted_tracks
            else:
                return {'error': f'Failed to get charts: {response.status_code}'}
        except Exception as e:
            return {'error': f'Charts exception: {str(e)}'}