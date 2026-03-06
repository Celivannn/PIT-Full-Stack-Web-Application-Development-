import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Paper,
  Button,
  Pagination,
  Grid,
  useTheme,
  alpha,
  IconButton,
  InputAdornment,
  TextField,
  Menu,
  MenuItem,
  Chip,
  Avatar,
  Divider,
  LinearProgress,
} from '@mui/material';
import TrackCard from '../components/TrackCard';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Favorite as FavoriteIcon,
  Search as SearchIcon,
  Sort as SortIcon,
  PlayArrow as PlayArrowIcon,
  Shuffle as ShuffleIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  MoreHoriz as MoreHorizIcon,
  MusicNote as MusicNoteIcon,
  AccessTime as AccessTimeIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Favorites = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playingTrack, setPlayingTrack] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [stats, setStats] = useState({
    totalDuration: 0,
    topArtists: [],
    mostPlayedGenre: '',
  });
  
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
    currentPage: 1,
  });

  useEffect(() => {
    fetchFavorites();
  }, []);

  useEffect(() => {
    // Calculate stats when favorites change
    if (favorites.length > 0) {
      calculateStats();
    }
  }, [favorites]);

  const fetchFavorites = async (page = 1) => {
    setLoading(true);
    setError('');
    
    try {
      console.log(`🔍 Fetching favorites page ${page}...`);
      const response = await api.get(`/music/favorites/?page=${page}`);
      console.log('✅ Favorites response:', response.data);
      
      if (response.data && Array.isArray(response.data.results)) {
        setFavorites(response.data.results);
        setPagination({
          count: response.data.count,
          next: response.data.next,
          previous: response.data.previous,
          currentPage: page,
        });
        
        if (response.data.results.length === 0) {
          toast('No favorites yet. Add some songs!', { icon: '❤️' });
        }
      } else if (Array.isArray(response.data)) {
        setFavorites(response.data);
        setPagination({
          count: response.data.length,
          next: null,
          previous: null,
          currentPage: 1,
        });
      } else {
        console.error('❌ Unexpected response format:', response.data);
        setFavorites([]);
        setError('Received invalid data format');
      }
    } catch (error) {
      console.error('❌ Error fetching favorites:', error);
      setError('Failed to load favorites');
      toast.error('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    // Calculate total duration (mock data - in reality you'd get this from API)
    const totalMinutes = favorites.length * 3.5; // Average song length 3.5 minutes
    setStats({
      totalDuration: Math.round(totalMinutes),
      topArtists: getTopArtists(favorites),
      mostPlayedGenre: 'Pop', // Mock data
    });
  };

  const getTopArtists = (favorites) => {
    const artistCount = {};
    favorites.forEach(fav => {
      artistCount[fav.artist_name] = (artistCount[fav.artist_name] || 0) + 1;
    });
    
    return Object.entries(artistCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([artist, count]) => ({ artist, count }));
  };

  const handlePageChange = (event, page) => {
    fetchFavorites(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayPause = (favorite) => {
    if (playingTrack?.id === favorite.id) {
      setPlayingTrack(null);
    } else {
      setPlayingTrack(favorite);
      if (favorite.preview_url) {
        console.log('🎵 Preview available:', favorite.preview_url);
      }
    }
  };

  const handlePlayAll = () => {
    if (filteredFavorites.length > 0) {
      setPlayingTrack(filteredFavorites[0]);
      toast.success(`Playing ${filteredFavorites.length} tracks`);
    }
  };

  const handleShufflePlay = () => {
    if (filteredFavorites.length > 0) {
      const randomIndex = Math.floor(Math.random() * filteredFavorites.length);
      setPlayingTrack(filteredFavorites[randomIndex]);
      toast.success('Shuffle play started');
    }
  };

  const handleRemoveFavorite = async (favorite) => {
    try {
      console.log('🗑️ Removing favorite:', favorite);
      
      const favoriteId = favorite.id;
      
      if (!favoriteId) {
        console.error('❌ No favorite ID found');
        toast.error('Cannot remove: No ID found');
        return;
      }

      console.log(`📡 Deleting favorite with ID: ${favoriteId}`);
      
      await api.delete(`/music/favorites/${favoriteId}/`);
      
      // Remove from local state
      setFavorites(favorites.filter(f => f.id !== favoriteId));
      
      // Update total count
      setPagination({
        ...pagination,
        count: pagination.count - 1,
      });
      
      toast.success('Removed from favorites');
      
      // If this was the last item on the page and not the first page, go to previous page
      if (favorites.length === 1 && pagination.currentPage > 1) {
        fetchFavorites(pagination.currentPage - 1);
      }
      
    } catch (error) {
      console.error('❌ Error removing favorite:', error);
      
      if (error.response?.status === 404) {
        toast.error('Favorite not found. Refreshing list...');
        fetchFavorites(pagination.currentPage);
      } else if (error.response?.status === 401) {
        toast.error('Please login again');
        localStorage.removeItem('token');
      } else {
        toast.error('Failed to remove from favorites');
      }
    }
  };

  const handleSortClick = (event) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchorEl(null);
  };

  const handleSortChange = (sortValue) => {
    setSortBy(sortValue);
    handleSortClose();
    
    // Sort favorites
    const sorted = [...favorites];
    if (sortValue === 'name') {
      sorted.sort((a, b) => a.track_name.localeCompare(b.track_name));
    } else if (sortValue === 'artist') {
      sorted.sort((a, b) => a.artist_name.localeCompare(b.artist_name));
    } else if (sortValue === 'recent') {
      sorted.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }
    setFavorites(sorted);
  };

  // Filter favorites based on search
  const filteredFavorites = favorites.filter(fav => 
    fav.track_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fav.artist_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fav.album_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && favorites.length === 0) {
    return (
      <Box sx={{ 
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.1)} 0%, ${alpha(theme.palette.background.default, 1)} 100%)`,
      }}>
        <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
          <CircularProgress />
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.1)} 0%, ${alpha(theme.palette.background.default, 1)} 100%)`,
    }}>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 10 }}>
        {/* Header Section */}
        <Box 
          sx={{ 
            mb: 4,
            p: 3,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.8)} 0%, ${alpha(theme.palette.primary.dark, 0.4)} 100%)`,
            border: '1px solid',
            borderColor: alpha(theme.palette.common.white, 0.1),
            backdropFilter: 'blur(10px)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: alpha(theme.palette.error.main, 0.2),
                  border: '3px solid',
                  borderColor: 'error.main',
                }}
              >
                <FavoriteIcon sx={{ fontSize: 40, color: 'error.main' }} />
              </Avatar>
              <Box>
                <Typography variant="overline" color="error.main" fontWeight="bold">
                  Playlist
                </Typography>
                <Typography variant="h3" fontWeight="bold">
                  Liked Songs
                </Typography>
                <Box display="flex" alignItems="center" gap={2} mt={1}>
                  <Typography variant="body2" color="text.secondary">
                    {pagination.count} {pagination.count === 1 ? 'song' : 'songs'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • {Math.round(pagination.count * 3.5)} minutes
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Action Buttons */}
            <Box display="flex" gap={2} mt={2}>
              <Button
                variant="contained"
                size="large"
                startIcon={<PlayArrowIcon />}
                onClick={handlePlayAll}
                disabled={filteredFavorites.length === 0}
                sx={{
                  borderRadius: 20,
                  px: 4,
                  bgcolor: 'error.main',
                  '&:hover': {
                    bgcolor: 'error.dark',
                  },
                }}
              >
                Play All
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<ShuffleIcon />}
                onClick={handleShufflePlay}
                disabled={filteredFavorites.length === 0}
                sx={{
                  borderRadius: 20,
                  px: 4,
                  borderColor: alpha(theme.palette.common.white, 0.3),
                  '&:hover': {
                    borderColor: 'error.main',
                  },
                }}
              >
                Shuffle
              </Button>
              <IconButton sx={{ ml: 'auto' }}>
                <DownloadIcon />
              </IconButton>
              <IconButton>
                <ShareIcon />
              </IconButton>
              <IconButton>
                <MoreHorizIcon />
              </IconButton>
            </Box>
          </Box>
        </Box>

        {/* Stats Cards */}
        {favorites.length > 0 && (
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: alpha(theme.palette.background.paper, 0.6),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <AccessTimeIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    {stats.totalDuration} min
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total listening time
                  </Typography>
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: alpha(theme.palette.background.paper, 0.6),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <MusicNoteIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h6" fontWeight="bold" noWrap>
                    {stats.topArtists[0]?.artist || 'Various Artists'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Top artist • {stats.topArtists[0]?.count || 0} songs
                  </Typography>
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: alpha(theme.palette.background.paper, 0.6),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <FavoriteIcon sx={{ fontSize: 40, color: 'error.main' }} />
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    {pagination.count}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total liked songs
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        )}

        {/* Search and Filter Bar */}
        {favorites.length > 0 && (
          <Box 
            sx={{ 
              mb: 3,
              p: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.background.paper, 0.6),
              backdropFilter: 'blur(10px)',
              border: '1px solid',
              borderColor: alpha(theme.palette.common.white, 0.1),
            }}
          >
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search in your liked songs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  variant="outlined"
                  size="small"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                    sx: {
                      borderRadius: 20,
                      bgcolor: alpha(theme.palette.common.white, 0.05),
                      '&:hover': {
                        bgcolor: alpha(theme.palette.common.white, 0.1),
                      },
                    }
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Box display="flex" gap={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                  {/* Sort Button */}
                  <Button
                    onClick={handleSortClick}
                    startIcon={<SortIcon />}
                    sx={{
                      color: 'text.secondary',
                      '&:hover': {
                        color: 'primary.main',
                      }
                    }}
                  >
                    Sort by: {sortBy === 'name' ? 'Name' : sortBy === 'artist' ? 'Artist' : 'Recently Added'}
                  </Button>
                  <Menu
                    anchorEl={sortAnchorEl}
                    open={Boolean(sortAnchorEl)}
                    onClose={handleSortClose}
                    PaperProps={{
                      sx: {
                        bgcolor: alpha(theme.palette.background.paper, 0.95),
                        backdropFilter: 'blur(10px)',
                        border: '1px solid',
                        borderColor: alpha(theme.palette.primary.main, 0.2),
                      }
                    }}
                  >
                    <MenuItem onClick={() => handleSortChange('recent')} selected={sortBy === 'recent'}>
                      Recently Added
                    </MenuItem>
                    <MenuItem onClick={() => handleSortChange('name')} selected={sortBy === 'name'}>
                      Track Name
                    </MenuItem>
                    <MenuItem onClick={() => handleSortChange('artist')} selected={sortBy === 'artist'}>
                      Artist Name
                    </MenuItem>
                  </Menu>

                  {/* Filter Chips */}
                  <Chip
                    icon={<FilterIcon />}
                    label="All"
                    variant="outlined"
                    sx={{ borderColor: alpha(theme.palette.common.white, 0.3) }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}

        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.error.main, 0.1),
              border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
            }}
            action={
              <Button color="inherit" size="small" onClick={() => fetchFavorites(pagination.currentPage)}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}
        
        {!error && filteredFavorites.length === 0 ? (
          <Paper 
            sx={{ 
              p: 8, 
              textAlign: 'center',
              bgcolor: alpha(theme.palette.background.paper, 0.5),
              backdropFilter: 'blur(10px)',
              borderRadius: 4,
            }}
          >
            <FavoriteIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              {searchQuery ? 'No matching songs' : 'No favorites yet'}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {searchQuery 
                ? `No songs match "${searchQuery}" in your favorites`
                : 'Search for songs and click the heart icon to add them to your favorites!'}
            </Typography>
            {!searchQuery && (
              <Button 
                variant="contained" 
                size="large"
                onClick={() => navigate('/search')}
                sx={{
                  borderRadius: 20,
                  px: 4,
                }}
              >
                Search Music
              </Button>
            )}
          </Paper>
        ) : (
          <>
            {/* Track List Header */}
            {filteredFavorites.length > 0 && (
              <Box 
                sx={{ 
                  display: 'flex',
                  p: 2,
                  borderBottom: 1,
                  borderColor: 'divider',
                  color: 'text.secondary',
                  typography: 'caption',
                }}
              >
                <Typography sx={{ width: 50 }}>#</Typography>
                <Typography sx={{ flex: 2 }}>TITLE</Typography>
                <Typography sx={{ flex: 1 }}>ARTIST</Typography>
                <Typography sx={{ flex: 1 }}>ALBUM</Typography>
                <Typography sx={{ width: 100, textAlign: 'center' }}>ACTIONS</Typography>
              </Box>
            )}

            <Box sx={{ mt: 2 }}>
              {filteredFavorites.map((favorite, index) => (
                <TrackCard
                  key={favorite.id}
                  track={{
                    id: favorite.spotify_track_id,
                    name: favorite.track_name,
                    artists: [favorite.artist_name],
                    artist_names: favorite.artist_name,
                    album: favorite.album_name,
                    album_image: favorite.album_image_url,
                    preview_url: favorite.preview_url,
                    index: index + 1 + (pagination.currentPage - 1) * 10,
                  }}
                  isPlaying={playingTrack?.id === favorite.id}
                  onPlayPause={() => handlePlayPause(favorite)}
                  isFavorite={true}
                  onFavorite={() => handleRemoveFavorite(favorite)}
                  showIndex={true}
                />
              ))}
            </Box>
            
            {pagination.count > 10 && (
              <Box display="flex" justifyContent="center" mt={4}>
                <Pagination
                  count={Math.ceil(pagination.count / 10)}
                  page={pagination.currentPage}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                  sx={{
                    '& .MuiPaginationItem-root': {
                      color: 'text.secondary',
                      '&.Mui-selected': {
                        color: 'primary.main',
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                      },
                    },
                  }}
                />
              </Box>
            )}
          </>
        )}
        
        {/* Debug info - remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <Paper sx={{ p: 2, mt: 4, bgcolor: 'grey.900' }}>
            <Typography variant="caption" color="text.secondary" component="div">
              Debug: Page {pagination.currentPage} | Total: {pagination.count} tracks | Showing: {filteredFavorites.length}
            </Typography>
          </Paper>
        )}
      </Container>
    </Box>
  );
};

export default Favorites;