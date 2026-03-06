import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Paper,
  Grid,
  Chip,
  useTheme,
  alpha,
  Tabs,
  Tab,
  Skeleton,
  Pagination,
  Button,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import TrackCard from '../components/TrackCard';
import AddToPlaylistDialog from '../components/AddToPlaylistDialog';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import toast from 'react-hot-toast';
import {
  Search as SearchIcon,
  MusicNote as MusicNoteIcon,
  Person as PersonIcon,
  Album as AlbumIcon,
  PlaylistPlay as PlaylistIcon,
  Whatshot as WhatshotIcon,
} from '@mui/icons-material';

const Search = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addTrackToPlaylist } = usePlaylists();
  
  const [tracks, setTracks] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorDetails, setErrorDetails] = useState('');
  const [playingTrack, setPlayingTrack] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [addToPlaylistOpen, setAddToPlaylistOpen] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [searchHistory, setSearchHistory] = useState([]);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [recentSearches, setRecentSearches] = useState([]);
  
  // Debounce timeout ref
  const searchTimeout = useRef(null);

  // Get search query from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get('q');
    if (query) {
      setSearchQuery(query);
      handleSearch(query);
      saveToSearchHistory(query);
    }
  }, [location.search]);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
      setSearchHistory(JSON.parse(saved));
    }
    
    // Mock trending searches
    setTrendingSearches([
      'Top Hits 2026',
      'Taylor Swift',
      'Ed Sheeran',
      'BTS',
      'Weeknd',
      'Pop Hits',
    ]);
  }, []);

  const saveToSearchHistory = (query) => {
    if (!query.trim()) return;
    
    const updated = [query, ...searchHistory.filter(q => q !== query)].slice(0, 10);
    setSearchHistory(updated);
    localStorage.setItem('searchHistory', JSON.stringify(updated));
  };

  const handleSearch = async (query) => {
    // Clear any pending search
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    if (!query.trim()) {
      setTracks([]);
      setArtists([]);
      setAlbums([]);
      setPlaylists([]);
      return;
    }

    // Update URL without reload
    navigate(`/search?q=${encodeURIComponent(query)}`, { replace: true });

    // Debounce search to prevent too many requests
    searchTimeout.current = setTimeout(async () => {
      console.log('🔍 ===== SEARCH DEBUG START =====');
      console.log('1️⃣ Query:', query);
      
      // Check token
      const token = localStorage.getItem('token');
      console.log('2️⃣ Token from localStorage:', token ? `${token.substring(0,20)}...` : 'MISSING');
      
      if (!token) {
        setError('You must be logged in to search');
        setLoading(false);
        toast.error('Please login first');
        return;
      }

      setLoading(true);
      setError('');
      setErrorDetails('');
      
      try {
        console.log('3️⃣ Making API call to:', `/music/search/?q=${encodeURIComponent(query)}&page=${page}`);
        
        const response = await api.get(`/music/search/?q=${encodeURIComponent(query)}&page=${page}`);
        
        console.log('5️⃣ Response status:', response.status);
        console.log('6️⃣ Response data:', response.data);
        
        // Handle different response formats
        let tracksData = [];
        if (Array.isArray(response.data)) {
          tracksData = response.data;
          setTotalPages(1);
        } else if (response.data?.results) {
          tracksData = response.data.results;
          setTotalPages(Math.ceil(response.data.count / 20) || 1);
        } else if (response.data?.data) {
          tracksData = response.data.data;
          setTotalPages(1);
        } else {
          tracksData = [];
        }
        
        setTracks(tracksData);
        
        // Extract artists and albums from tracks
        const uniqueArtists = [];
        const uniqueAlbums = [];
        tracksData.forEach(track => {
          // Add artist
          const artistName = track.artist_names || (track.artists ? track.artists.join(', ') : 'Unknown');
          if (!uniqueArtists.find(a => a.name === artistName)) {
            uniqueArtists.push({
              id: `artist-${artistName}`,
              name: artistName,
              image: track.album_image,
            });
          }
          
          // Add album
          const albumName = track.album || 'Unknown Album';
          if (!uniqueAlbums.find(a => a.name === albumName)) {
            uniqueAlbums.push({
              id: `album-${albumName}`,
              name: albumName,
              artist: artistName,
              image: track.album_image,
              year: '2026',
            });
          }
        });
        
        setArtists(uniqueArtists.slice(0, 6));
        setAlbums(uniqueAlbums.slice(0, 6));
        
        // Create mock playlists based on search
        const mockPlaylists = [
          {
            id: 'playlist-1',
            name: `${query} - Top Hits`,
            description: `Best ${query} songs`,
            image: tracksData[0]?.album_image,
            track_count: 45,
          },
          {
            id: 'playlist-2',
            name: `${query} Mix`,
            description: `Curated ${query} playlist`,
            image: tracksData[1]?.album_image,
            track_count: 32,
          },
          {
            id: 'playlist-3',
            name: `${query} Essentials`,
            description: `Essential ${query} tracks`,
            image: tracksData[2]?.album_image,
            track_count: 28,
          },
        ];
        setPlaylists(mockPlaylists);
        
        if (tracksData.length === 0) {
          toast.error('No tracks found');
        } else {
          toast.success(`Found ${tracksData.length} tracks`);
        }
      } catch (error) {
        console.log('❌ ===== ERROR DETAILS =====');
        console.log('8️⃣ Error message:', error.message);
        
        let errorMessage = 'Failed to search tracks';
        let errorDetail = '';
        
        if (error.response) {
          if (error.response.status === 401) {
            errorMessage = 'Session expired. Please login again.';
            localStorage.removeItem('token');
          } else if (error.response.status === 429) {
            errorMessage = 'Too many requests. Please wait a moment.';
          } else if (error.response.status >= 500) {
            errorMessage = 'Server error. Please try again later.';
          }
        } else if (error.request) {
          errorMessage = 'No response from server. Check if Django is running.';
        }
        
        setError(errorMessage);
        setErrorDetails(errorDetail);
        setTracks([]);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
        console.log('🔍 ===== SEARCH DEBUG END =====');
      }
    }, 500);
  };

  const handlePlayPause = (track) => {
    if (playingTrack?.id === track.id) {
      setPlayingTrack(null);
    } else {
      setPlayingTrack(track);
      if (track.preview_url) {
        console.log('🎵 Playing preview for:', track.name);
      } else {
        toast.error('No preview available for this track');
      }
    }
  };

  const handleFavorite = async (track) => {
    try {
      if (favorites.includes(track.id)) {
        toast.error('Already in favorites');
        return;
      }

      const favoriteData = {
        spotify_track_id: track.id,
        track_name: track.name,
        artist_name: track.artist_names || (track.artists ? track.artists.join(', ') : 'Unknown Artist'),
        album_name: track.album || 'Unknown Album',
        album_image_url: track.album_image || '',
        preview_url: track.preview_url || null,
      };
      
      const response = await api.post('/music/favorites/', favoriteData);
      setFavorites([...favorites, track.id]);
      toast.success('Added to favorites!');
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('Track already in favorites');
      } else if (error.response?.status === 401) {
        toast.error('Please login to add favorites');
      } else {
        toast.error('Failed to add to favorites');
      }
    }
  };

  const handleAddToPlaylist = (track) => {
    setSelectedTrack(track);
    setAddToPlaylistOpen(true);
  };

  const handleAddToPlaylistComplete = async (playlistId, track) => {
    if (!track) return;
    
    const trackData = {
      track_id: track.id,
      track_name: track.name,
      artist_name: track.artist_names || (track.artists ? track.artists.join(', ') : 'Unknown Artist'),
      album_name: track.album || 'Unknown Album',
      album_image_url: track.album_image || '',
      preview_url: track.preview_url || null,
    };
    
    const result = await addTrackToPlaylist(playlistId, trackData);
    if (result.success) {
      setAddToPlaylistOpen(false);
      toast.success('Added to playlist!');
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handlePageChange = (event, value) => {
    setPage(value);
    handleSearch(searchQuery);
  };

  const handleRecentSearchClick = (query) => {
    setSearchQuery(query);
    handleSearch(query);
  };

  const ArtistCard = ({ artist }) => (
    <Paper
      sx={{
        p: 2,
        textAlign: 'center',
        cursor: 'pointer',
        bgcolor: alpha(theme.palette.background.paper, 0.7),
        backdropFilter: 'blur(10px)',
        transition: 'all 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          bgcolor: alpha(theme.palette.background.paper, 0.9),
        }
      }}
    >
      <Box
        sx={{
          width: 100,
          height: 100,
          mx: 'auto',
          mb: 1,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '3px solid',
          borderColor: alpha(theme.palette.primary.main, 0.3),
        }}
      >
        <img
          src={artist.image || 'https://via.assets.so/img.jpg?w=100&h=100&tc=#1DB954&bg=#181818'}
          alt={artist.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = 'https://via.assets.so/img.jpg?w=100&h=100&tc=#1DB954&bg=#181818';
          }}
        />
      </Box>
      <Typography variant="subtitle2" noWrap fontWeight="bold">
        {artist.name}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Artist
      </Typography>
    </Paper>
  );

  const AlbumCard = ({ album }) => (
    <Paper
      sx={{
        p: 2,
        cursor: 'pointer',
        bgcolor: alpha(theme.palette.background.paper, 0.7),
        backdropFilter: 'blur(10px)',
        transition: 'all 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          bgcolor: alpha(theme.palette.background.paper, 0.9),
        }
      }}
    >
      <Box
        sx={{
          width: '100%',
          aspectRatio: '1/1',
          mb: 1,
          borderRadius: 1,
          overflow: 'hidden',
        }}
      >
        <img
          src={album.image || 'https://via.assets.so/img.jpg?w=140&h=140&tc=#1DB954&bg=#181818'}
          alt={album.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = 'https://via.assets.so/img.jpg?w=140&h=140&tc=#1DB954&bg=#181818';
          }}
        />
      </Box>
      <Typography variant="subtitle2" noWrap fontWeight="bold">
        {album.name}
      </Typography>
      <Typography variant="caption" color="text.secondary" noWrap>
        {album.artist} • {album.year}
      </Typography>
    </Paper>
  );

  const PlaylistCard = ({ playlist }) => (
    <Paper
      sx={{
        p: 2,
        cursor: 'pointer',
        bgcolor: alpha(theme.palette.background.paper, 0.7),
        backdropFilter: 'blur(10px)',
        transition: 'all 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          bgcolor: alpha(theme.palette.background.paper, 0.9),
        }
      }}
    >
      <Box
        sx={{
          width: '100%',
          aspectRatio: '1/1',
          mb: 1,
          borderRadius: 1,
          overflow: 'hidden',
        }}
      >
        <img
          src={playlist.image || 'https://via.assets.so/img.jpg?w=140&h=140&tc=#1DB954&bg=#181818'}
          alt={playlist.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = 'https://via.assets.so/img.jpg?w=140&h=140&tc=#1DB954&bg=#181818';
          }}
        />
      </Box>
      <Typography variant="subtitle2" noWrap fontWeight="bold">
        {playlist.name}
      </Typography>
      <Typography variant="caption" color="text.secondary" noWrap>
        {playlist.description}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {playlist.track_count} songs
      </Typography>
    </Paper>
  );

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.1)} 0%, ${alpha(theme.palette.background.default, 1)} 100%)`,
    }}>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 10 }}>
        {/* Header */}
        <Box mb={4}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Search
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Find your favorite music, artists, and playlists
          </Typography>
        </Box>
        
        {/* Search Bar */}
        <SearchBar 
          onSearch={handleSearch} 
          initialValue={searchQuery}
          autoFocus
        />
        
        {/* Trending Searches */}
        {!searchQuery && trendingSearches.length > 0 && (
          <Box mt={3}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <WhatshotIcon sx={{ color: 'primary.main' }} />
              <Typography variant="h6" fontWeight="bold">Trending Searches</Typography>
            </Box>
            <Box display="flex" gap={1} flexWrap="wrap">
              {trendingSearches.map((term) => (
                <Chip
                  key={term}
                  label={term}
                  onClick={() => handleRecentSearchClick(term)}
                  sx={{
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.2),
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
        
        {/* Recent Searches */}
        {!searchQuery && searchHistory.length > 0 && (
          <Box mt={3}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Recent Searches
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {searchHistory.map((term) => (
                <Chip
                  key={term}
                  label={term}
                  onDelete={() => {
                    const updated = searchHistory.filter(t => t !== term);
                    setSearchHistory(updated);
                    localStorage.setItem('searchHistory', JSON.stringify(updated));
                  }}
                  onClick={() => handleRecentSearchClick(term)}
                  sx={{
                    bgcolor: alpha(theme.palette.background.paper, 0.7),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.background.paper, 0.9),
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
        
        {/* Loading State */}
        {loading && (
          <Box mt={4}>
            <Grid container spacing={2}>
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <Grid item xs={6} sm={4} md={2} key={item}>
                  <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 2 }} />
                  <Skeleton variant="text" sx={{ mt: 1 }} />
                  <Skeleton variant="text" width="60%" />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
        
        {/* Error State */}
        {error && (
          <Paper sx={{ p: 2, mt: 2, mb: 2, bgcolor: 'error.dark' }}>
            <Alert severity="error" sx={{ mb: 1 }}>
              {error}
            </Alert>
            {errorDetails && (
              <Typography 
                variant="body2" 
                component="pre" 
                sx={{ 
                  color: 'error.light', 
                  overflow: 'auto',
                  p: 2,
                  bgcolor: 'rgba(0,0,0,0.3)',
                  borderRadius: 1,
                  fontSize: '0.75rem',
                }}
              >
                {errorDetails}
              </Typography>
            )}
          </Paper>
        )}
        
        {/* Search Results */}
        {searchQuery && !loading && !error && (
          <Box mt={4}>
            {/* Result Type Tabs */}
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange}
              sx={{
                mb: 3,
                borderBottom: 1,
                borderColor: 'divider',
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 'bold',
                }
              }}
            >
              <Tab label={`Tracks (${tracks.length})`} icon={<MusicNoteIcon />} iconPosition="start" />
              <Tab label={`Artists (${artists.length})`} icon={<PersonIcon />} iconPosition="start" />
              <Tab label={`Albums (${albums.length})`} icon={<AlbumIcon />} iconPosition="start" />
              <Tab label={`Playlists (${playlists.length})`} icon={<PlaylistIcon />} iconPosition="start" />
            </Tabs>
            
            {/* Tracks Tab */}
            {activeTab === 0 && (
              <Box>
                {tracks.length > 0 ? (
                  <>
                    {tracks.map((track) => (
                      <TrackCard
                        key={track.id}
                        track={track}
                        isPlaying={playingTrack?.id === track.id}
                        onPlayPause={handlePlayPause}
                        isFavorite={favorites.includes(track.id)}
                        onFavorite={handleFavorite}
                        onAddToPlaylist={handleAddToPlaylist}
                      />
                    ))}
                    
                    {/* Pagination */}
                    {totalPages > 1 && (
                      <Box display="flex" justifyContent="center" mt={4}>
                        <Pagination 
                          count={totalPages} 
                          page={page} 
                          onChange={handlePageChange}
                          color="primary"
                          size="large"
                        />
                      </Box>
                    )}
                  </>
                ) : (
                  <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'background.paper' }}>
                    <SearchIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      No tracks found for "{searchQuery}"
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try different keywords or check the spelling
                    </Typography>
                  </Paper>
                )}
              </Box>
            )}
            
            {/* Artists Tab */}
            {activeTab === 1 && (
              <Grid container spacing={2}>
                {artists.map((artist) => (
                  <Grid item xs={6} sm={4} md={3} lg={2} key={artist.id}>
                    <ArtistCard artist={artist} />
                  </Grid>
                ))}
              </Grid>
            )}
            
            {/* Albums Tab */}
            {activeTab === 2 && (
              <Grid container spacing={2}>
                {albums.map((album) => (
                  <Grid item xs={6} sm={4} md={3} lg={2} key={album.id}>
                    <AlbumCard album={album} />
                  </Grid>
                ))}
              </Grid>
            )}
            
            {/* Playlists Tab */}
            {activeTab === 3 && (
              <Grid container spacing={2}>
                {playlists.map((playlist) => (
                  <Grid item xs={6} sm={4} md={3} lg={2} key={playlist.id}>
                    <PlaylistCard playlist={playlist} />
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}
        
        {/* Empty State */}
        {!searchQuery && !loading && !error && (
          <Paper sx={{ 
            p: 8, 
            textAlign: 'center', 
            bgcolor: alpha(theme.palette.background.paper, 0.5),
            backdropFilter: 'blur(10px)',
            borderRadius: 4,
            mt: 4,
          }}>
            <SearchIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Search for music
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Find songs, artists, albums, and playlists
            </Typography>
          </Paper>
        )}

        {/* Add to Playlist Dialog */}
        <AddToPlaylistDialog
          open={addToPlaylistOpen}
          onClose={() => setAddToPlaylistOpen(false)}
          track={selectedTrack}
          onAdd={(playlistId) => handleAddToPlaylistComplete(playlistId, selectedTrack)}
        />
      </Container>
    </Box>
  );
};

export default Search;