import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Avatar,
  IconButton,
  CircularProgress,
  Button,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Alert,
  LinearProgress,
  useTheme,
  alpha,
  useMediaQuery,
} from '@mui/material';
import {
  PlayArrow as PlayArrowIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  LibraryMusic as LibraryMusicIcon,
  Whatshot as WhatshotIcon,
  TrendingUp as TrendingUpIcon,
  Pause as PauseIcon,
  MoreHoriz as MoreHorizIcon,
  Shuffle as ShuffleIcon,
  Repeat as RepeatIcon,
  SkipPrevious as SkipPreviousIcon,
  SkipNext as SkipNextIcon,
  VolumeUp as VolumeUpIcon,
  Devices as DevicesIcon,
  QueueMusic as QueueMusicIcon,
  Home as HomeIcon,
  Menu as MenuIcon,
  AccessTime as AccessTimeIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import TrackCard from '../components/TrackCard';

const Home = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const { playlists } = usePlaylists();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  const [loading, setLoading] = useState(true);
  const [trending, setTrending] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [popularArtists, setPopularArtists] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [playingTrack, setPlayingTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [greeting, setGreeting] = useState('');
  const [featuredPlaylists, setFeaturedPlaylists] = useState([]);
  const [recommendedForYou, setRecommendedForYou] = useState([]);
  const [showVisualizer, setShowVisualizer] = useState(false);

  // Default placeholder image that works
  const placeholderImage = 'https://via.assets.so/img.jpg?w=140&h=140&tc=#1DB954&bg=#181818&t=No Image';

  useEffect(() => {
    fetchHomeData();
    updateGreeting();
    
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  const updateGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else if (hour < 20) setGreeting('Good evening');
    else setGreeting('Good night');
    
    setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  const fetchHomeData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch user's favorites
      try {
        const favResponse = await api.get('/music/favorites/?limit=20');
        if (favResponse.data?.results) {
          setFavorites(favResponse.data.results);
        } else if (Array.isArray(favResponse.data)) {
          setFavorites(favResponse.data);
        }
      } catch (favError) {
        console.log('No favorites yet');
      }

      // Fetch trending tracks
      const trendingQueries = ['top hits 2026', 'viral 50', 'global top 50', 'trending now'];
      const trendingPromises = trendingQueries.map(query => 
        api.get(`/music/search/?q=${encodeURIComponent(query)}&limit=8`)
      );
      
      const trendingResults = await Promise.all(trendingPromises);
      const trendingTracks = trendingResults
        .flatMap(res => Array.isArray(res.data) ? res.data : (res.data?.data || []))
        .filter((track, index, self) => index === self.findIndex(t => t.id === track.id))
        .slice(0, 12);
      
      setTrending(trendingTracks);

      // Create featured playlists - NOW WITH 6 ITEMS
      const featured = [];
      const genres = ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'R&B', 'Indie', 'Jazz', 'Classical'];
      const genreImages = [
        'https://i.scdn.co/image/ab67706f00000002fe6e17f5ee7f0f6a7e0b8b1a',
        'https://i.scdn.co/image/ab67706f0000000260b7f5c8c0c6b8e8b7a5c9d0',
        'https://i.scdn.co/image/ab67706f00000002e4e7b9c8a0b9c8d7e6f5a4b3',
        'https://i.scdn.co/image/ab67706f00000002a5d4c3b2a1f0e9d8c7b6a5',
        'https://i.scdn.co/image/ab67706f0000000298a7b6c5d4e3f2g1h0i9j8k',
        'https://i.scdn.co/image/ab67706f000000027b6a5d4c3b2a1f0e9d8c7b6',
      ];
      
      genres.slice(0, 6).forEach((genre, index) => {
        featured.push({
          id: `featured-${index}`,
          name: `${genre} Hits 2026`,
          description: `Top ${genre} tracks right now`,
          cover_image: genreImages[index] || trendingTracks[index % trendingTracks.length]?.album_image || placeholderImage,
          track_count: Math.floor(Math.random() * 30) + 40,
        });
      });
      setFeaturedPlaylists(featured);

      // Create recommendations
      setRecommendedForYou(trendingTracks.slice(0, 6));

      // Fetch popular artists
      const artistQueries = [
        'Ed Sheeran', 
        'Taylor Swift', 
        'BTS', 
        'Ariana Grande', 
        'Drake', 
        'The Weeknd', 
        'Bad Bunny', 
        'Harry Styles',
        'Post Malone',
        'Billie Eilish',
        'Dua Lipa'
      ];
      
      const artistPromises = artistQueries.map(artist => 
        api.get(`/music/search/?q=${encodeURIComponent(artist)}&limit=1`)
      );
      
      const artistResults = await Promise.all(artistPromises);
      const artistsData = artistResults
        .map(res => Array.isArray(res.data) ? res.data[0] : res.data?.data?.[0])
        .filter(Boolean);
      setPopularArtists(artistsData);

      // Get recent searches
      const saved = localStorage.getItem('recentSearches');
      if (saved) {
        setRecentSearches(JSON.parse(saved).slice(0, 6));
      }

    } catch (error) {
      console.error('Error fetching home data:', error);
      setError('Failed to load some content. Please refresh.');
      toast.error('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayTrack = (track) => {
    if (playingTrack?.id === track.id) {
      setIsPlaying(!isPlaying);
    } else {
      setPlayingTrack(track);
      setIsPlaying(true);
      setShowVisualizer(true);
      if (!track.preview_url) {
        toast.error('No preview available');
      }
    }
  };

  const handleAddToFavorites = async (track) => {
    try {
      if (favorites.some(f => f.spotify_track_id === track.id)) {
        toast.error('Already in favorites');
        return;
      }

      const favoriteData = {
        spotify_track_id: track.id,
        track_name: track.name,
        artist_name: track.artist_names || (track.artists ? track.artists.join(', ') : 'Unknown'),
        album_name: track.album || 'Unknown',
        album_image_url: track.album_image || '',
        preview_url: track.preview_url,
      };
      
      await api.post('/music/favorites/', favoriteData);
      toast.success('Added to favorites!');
      
      const favResponse = await api.get('/music/favorites/?limit=20');
      if (favResponse.data?.results) {
        setFavorites(favResponse.data.results);
      }
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('Already in favorites');
      } else {
        toast.error('Failed to add to favorites');
      }
    }
  };

  const isFavorite = (trackId) => {
    return favorites.some(f => f.spotify_track_id === trackId);
  };

  const ArtistCard = ({ artist }) => (
    <Box 
      sx={{ 
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'transform 0.2s',
        '&:hover': {
          transform: 'scale(1.05)',
        },
        width: '100%',
      }}
    >
      <Avatar
        src={artist.album_image}
        sx={{ 
          width: isMobile ? 70 : 100, 
          height: isMobile ? 70 : 100, 
          mx: 'auto', 
          mb: 1,
          border: '3px solid',
          borderColor: alpha(theme.palette.primary.main, 0.5),
          boxShadow: `0 4px 15px ${alpha(theme.palette.common.black, 0.3)}`,
        }}
        onError={(e) => {
          e.target.src = placeholderImage;
        }}
      >
        {artist.artist_names?.charAt(0) || '?'}
      </Avatar>
      <Typography 
        variant={isMobile ? "caption" : "subtitle2"} 
        fontWeight="bold"
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          px: 1
        }}
      >
        {artist.artist_names || artist.name}
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block">
        Artist
      </Typography>
    </Box>
  );

  const PlaylistCard = ({ playlist }) => (
    <Card 
      sx={{ 
        bgcolor: alpha(theme.palette.background.paper, 0.7),
        backdropFilter: 'blur(10px)',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        borderRadius: 2,
        border: '1px solid',
        borderColor: alpha(theme.palette.common.white, 0.1),
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
          transform: 'translateY(-4px)',
          bgcolor: alpha(theme.palette.background.paper, 0.9),
          borderColor: theme.palette.primary.main,
          boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.4)}`,
        }
      }}
      onClick={() => navigate(`/playlist/${playlist.id}`)}
    >
      <Box sx={{ position: 'relative', pt: '100%' }}>
        <CardMedia
          component="img"
          sx={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          image={playlist.cover_image || placeholderImage}
          alt={playlist.name}
          onError={(e) => {
            e.target.src = placeholderImage;
          }}
        />
      </Box>
      <CardContent sx={{ px: 1.5, py: 1.5 }}>
        <Typography 
          variant={isMobile ? "caption" : "subtitle2"} 
          fontWeight="bold"
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {playlist.name}
        </Typography>
        <Typography 
          variant="caption" 
          color="text.secondary"
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            display: 'block'
          }}
        >
          {playlist.description || `${playlist.track_count || 0} songs`}
        </Typography>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ width: '100%', minHeight: '100vh' }}>
        <LinearProgress color="primary" />
        <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
          <CircularProgress />
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.2)} 0%, ${alpha(theme.palette.background.default, 1)} 100%)`,
    }}>
      {/* Visualizer Background */}
      {showVisualizer && playingTrack && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: isMobile ? '200px' : '400px',
            backgroundImage: `url(/Visualizer.jpg)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.3,
            zIndex: 0,
            pointerEvents: 'none',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '100px',
              background: 'linear-gradient(to bottom, transparent, #000)',
            }
          }}
        />
      )}

      <Container 
        maxWidth={false} 
        sx={{ 
          mt: 2, 
          mb: 10, 
          position: 'relative', 
          zIndex: 1,
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
        {/* Top Navigation Bar */}
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            mb: 3,
            p: 1.5,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.background.paper, 0.6),
            backdropFilter: 'blur(10px)',
            border: '1px solid',
            borderColor: alpha(theme.palette.common.white, 0.1),
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton color="inherit" size={isMobile ? "small" : "medium"}>
              <MenuIcon />
            </IconButton>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                size={isMobile ? "small" : "medium"}
                startIcon={<HomeIcon />}
                sx={{ 
                  bgcolor: alpha(theme.palette.primary.main, 0.8),
                  '&:hover': { bgcolor: theme.palette.primary.main },
                  display: { xs: 'none', sm: 'flex' }
                }}
              >
                Home
              </Button>
              <Button
                variant="text"
                size={isMobile ? "small" : "medium"}
                sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'flex' } }}
                onClick={() => navigate('/search')}
              >
                Search
              </Button>
              <Button
                variant="text"
                size={isMobile ? "small" : "medium"}
                sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'flex' } }}
                onClick={() => navigate('/playlists')}
              >
                Library
              </Button>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {currentTime}
            </Typography>
            <Avatar 
              src={user?.avatar} 
              sx={{ width: isMobile ? 28 : 32, height: isMobile ? 28 : 32, cursor: 'pointer' }}
            >
              {user?.username?.charAt(0) || 'U'}
            </Avatar>
          </Box>
        </Box>

        {/* Welcome Header */}
        <Box 
          sx={{ 
            mb: 4,
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.8)} 0%, ${alpha(theme.palette.secondary.dark, 0.4)} 100%)`,
            border: '1px solid',
            borderColor: alpha(theme.palette.common.white, 0.1),
            backdropFilter: 'blur(10px)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {!playingTrack && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: isMobile ? '100px' : '200px',
                height: '100%',
                backgroundImage: `url(/Visualizer.jpg)`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 0.3,
                mask: 'linear-gradient(to left, black, transparent)',
              }}
            />
          )}
          
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography variant={isMobile ? "h4" : "h3"} gutterBottom fontWeight="bold">
              {greeting}, {user?.username || 'Guest'}!
            </Typography>
            <Typography variant={isMobile ? "body1" : "h6"} color="text.secondary" sx={{ opacity: 0.9 }}>
              {playingTrack ? (
                <>Now playing: <strong>{playingTrack.name}</strong> • {playingTrack.artist_names || 'Unknown Artist'}</>
              ) : (
                'Ready to vibe? Start playing some music'
              )}
            </Typography>
          </Box>
        </Box>

        {error && (
          <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Quick Access Cards - Now with equal spacing */}
        <Box sx={{ mb: 4 }}>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={6} md={3}>
              <Paper 
                sx={{ 
                  p: { xs: 1.5, sm: 2 }, 
                  bgcolor: alpha(theme.palette.primary.main, 0.2),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: alpha(theme.palette.primary.main, 0.3),
                  transition: 'all 0.2s',
                  height: '100%',
                  width: '100%',
                  '&:hover': { 
                    bgcolor: alpha(theme.palette.primary.main, 0.3),
                    transform: 'translateY(-2px)',
                  }
                }}
                onClick={() => navigate('/playlists')}
              >
                <LibraryMusicIcon sx={{ fontSize: { xs: 24, sm: 32 }, color: 'primary.main' }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" fontWeight="bold" noWrap>
                    Your Library
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {playlists.length} playlists
                  </Typography>
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Paper 
                sx={{ 
                  p: { xs: 1.5, sm: 2 }, 
                  bgcolor: alpha(theme.palette.error.main, 0.2),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: alpha(theme.palette.error.main, 0.3),
                  transition: 'all 0.2s',
                  height: '100%',
                  width: '100%',
                  '&:hover': { 
                    bgcolor: alpha(theme.palette.error.main, 0.3),
                    transform: 'translateY(-2px)',
                  }
                }}
                onClick={() => navigate('/favorites')}
              >
                <FavoriteIcon sx={{ fontSize: { xs: 24, sm: 32 }, color: 'error.main' }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" fontWeight="bold" noWrap>
                    Liked Songs
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {favorites.length} tracks
                  </Typography>
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Paper 
                sx={{ 
                  p: { xs: 1.5, sm: 2 }, 
                  bgcolor: alpha(theme.palette.warning.main, 0.2),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: alpha(theme.palette.warning.main, 0.3),
                  transition: 'all 0.2s',
                  height: '100%',
                  width: '100%',
                  '&:hover': { 
                    bgcolor: alpha(theme.palette.warning.main, 0.3),
                    transform: 'translateY(-2px)',
                  }
                }}
                onClick={() => navigate('/search')}
              >
                <WhatshotIcon sx={{ fontSize: { xs: 24, sm: 32 }, color: 'warning.main' }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" fontWeight="bold" noWrap>
                    Discover
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    New music
                  </Typography>
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Paper 
                sx={{ 
                  p: { xs: 1.5, sm: 2 }, 
                  bgcolor: alpha(theme.palette.success.main, 0.2),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: alpha(theme.palette.success.main, 0.3),
                  transition: 'all 0.2s',
                  height: '100%',
                  width: '100%',
                  '&:hover': { 
                    bgcolor: alpha(theme.palette.success.main, 0.3),
                    transform: 'translateY(-2px)',
                  }
                }}
                onClick={() => navigate('/trending')}
              >
                <TrendingUpIcon sx={{ fontSize: { xs: 24, sm: 32 }, color: 'success.main' }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" fontWeight="bold" noWrap>
                    Trending
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    #1 in your area
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* Featured Playlists - NOW WITH 6 ITEMS */}
        {featuredPlaylists.length > 0 && (
          <Box mb={5}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                Featured Playlists
              </Typography>
              <Button 
                color="primary" 
                size={isMobile ? "small" : "medium"}
                endIcon={<PlayArrowIcon />}
                sx={{ textTransform: 'none' }}
              >
                PLAY ALL
              </Button>
            </Box>
            <Grid container spacing={2}>
              {featuredPlaylists.slice(0, 6).map((playlist) => (
                <Grid item xs={6} sm={4} md={2} key={playlist.id}>
                  <PlaylistCard playlist={playlist} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Your Playlists Section */}
        {playlists.length > 0 && (
          <Box mb={5}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                Your Playlists
              </Typography>
              <Button color="primary" size={isMobile ? "small" : "medium"} onClick={() => navigate('/playlists')}>
                See All
              </Button>
            </Box>
            <Grid container spacing={2}>
              {playlists.slice(0, 4).map((playlist) => (
                <Grid item xs={6} sm={4} md={3} key={playlist.id}>
                  <PlaylistCard playlist={playlist} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Recommended for You */}
        {recommendedForYou.length > 0 && (
          <Box mb={5}>
            <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold" mb={2}>
              Recommended for You
            </Typography>
            <Grid container spacing={2}>
              {recommendedForYou.map((track, index) => (
                <Grid item xs={6} sm={4} md={2} key={`rec-${track.id || index}`}>
                  <Card sx={{ 
                    bgcolor: alpha(theme.palette.background.paper, 0.7),
                    backdropFilter: 'blur(10px)',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.common.white, 0.1),
                    height: '100%',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      borderColor: theme.palette.primary.main,
                    }
                  }}>
                    <Box sx={{ position: 'relative', pt: '100%' }}>
                      <CardMedia
                        component="img"
                        sx={{ 
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        image={track.album_image || placeholderImage}
                        alt={track.album}
                      />
                      <Box sx={{
                        position: 'absolute',
                        bottom: 8,
                        right: 8,
                      }}>
                        <IconButton
                          sx={{ bgcolor: theme.palette.primary.main }}
                          size="small"
                          onClick={() => handlePlayTrack(track)}
                        >
                          {playingTrack?.id === track.id && isPlaying ? 
                            <PauseIcon fontSize="small" /> : 
                            <PlayArrowIcon fontSize="small" />
                          }
                        </IconButton>
                      </Box>
                    </Box>
                    <CardContent>
                      <Typography variant="caption" fontWeight="bold" noWrap>
                        {track.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" noWrap>
                        {track.artist_names || 'Unknown Artist'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Trending Tracks */}
        {trending.length > 0 && (
          <Box mb={5}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                <TrendingUpIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'primary.main' }} />
                Trending Now
              </Typography>
              <Button color="primary" size={isMobile ? "small" : "medium"}>See All</Button>
            </Box>
            <Grid container spacing={2}>
              {trending.slice(0, 6).map((track, index) => (
                <Grid item xs={6} sm={4} md={2} key={`trending-${track.id || index}`}>
                  <Card sx={{ 
                    bgcolor: alpha(theme.palette.background.paper, 0.7),
                    backdropFilter: 'blur(10px)',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.common.white, 0.1),
                    height: '100%',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      borderColor: theme.palette.primary.main,
                    }
                  }}>
                    <Box sx={{ position: 'relative', pt: '100%' }}>
                      <CardMedia
                        component="img"
                        sx={{ 
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        image={track.album_image || placeholderImage}
                        alt={track.album}
                      />
                      <Box sx={{
                        position: 'absolute',
                        bottom: 8,
                        right: 8,
                      }}>
                        <IconButton
                          sx={{ bgcolor: theme.palette.primary.main }}
                          size="small"
                          onClick={() => handlePlayTrack(track)}
                        >
                          {playingTrack?.id === track.id && isPlaying ? 
                            <PauseIcon fontSize="small" /> : 
                            <PlayArrowIcon fontSize="small" />
                          }
                        </IconButton>
                      </Box>
                    </Box>
                    <CardContent>
                      <Typography variant="caption" fontWeight="bold" noWrap>
                        {track.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" noWrap>
                        {track.artist_names || 'Unknown Artist'}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <IconButton 
                        size="small" 
                        onClick={() => handleAddToFavorites(track)}
                        sx={{ color: isFavorite(track.id) ? theme.palette.error.main : 'text.secondary' }}
                      >
                        {isFavorite(track.id) ? 
                          <FavoriteIcon fontSize="small" /> : 
                          <FavoriteBorderIcon fontSize="small" />
                        }
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Popular Artists */}
        {popularArtists.length > 0 && (
          <Box mb={5}>
            <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold" mb={2}>
              Popular Artists
            </Typography>
            <Grid container spacing={2}>
              {popularArtists.slice(0, 11).map((artist, index) => (
                <Grid item xs={3} sm={3} md={1.5} key={`artist-${artist.id || index}`}>
                  <ArtistCard artist={artist} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Recently Played */}
        {recentSearches.length > 0 && (
          <Box mb={5}>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <AccessTimeIcon sx={{ color: 'text.secondary' }} />
              <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                Recently Played
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {recentSearches.map((track, index) => (
                <TrackCard
                  key={`recent-${track.id || index}`}
                  track={track}
                  isPlaying={playingTrack?.id === track.id}
                  onPlayPause={handlePlayTrack}
                  isFavorite={isFavorite(track.id)}
                  onFavorite={handleAddToFavorites}
                  showFavorite={false}
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Now Playing Bar */}
        {playingTrack && (
          <Paper
            sx={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              p: { xs: 1, sm: 2 },
              bgcolor: alpha(theme.palette.background.paper, 0.95),
              backdropFilter: 'blur(10px)',
              borderTop: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.3),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 1000,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: { xs: '30%', sm: '25%' } }}>
              <img 
                src={playingTrack.album_image || placeholderImage} 
                alt={playingTrack.name}
                style={{ width: isMobile ? 40 : 56, height: isMobile ? 40 : 56, borderRadius: 4 }}
              />
              <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight="bold" noWrap>
                  {playingTrack.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {playingTrack.artist_names || 'Unknown Artist'}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: { xs: '40%', sm: '50%' } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                <IconButton size="small" sx={{ display: { xs: 'none', sm: 'flex' } }}>
                  <ShuffleIcon fontSize="small" />
                </IconButton>
                <IconButton size="small">
                  <SkipPreviousIcon />
                </IconButton>
                <IconButton 
                  sx={{ 
                    bgcolor: 'primary.main',
                    '&:hover': { bgcolor: 'primary.dark' },
                  }}
                  size={isMobile ? "small" : "medium"}
                  onClick={() => setIsPlaying(!isPlaying)}
                >
                  {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
                </IconButton>
                <IconButton size="small">
                  <SkipNextIcon />
                </IconButton>
                <IconButton size="small" sx={{ display: { xs: 'none', sm: 'flex' } }}>
                  <RepeatIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '30%', sm: '25%' }, justifyContent: 'flex-end' }}>
              <IconButton size="small">
                <VolumeUpIcon />
              </IconButton>
            </Box>
          </Paper>
        )}

        {/* Footer */}
        <Box 
          component="footer" 
          sx={{
            mt: 8,
            pt: 4,
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <Grid container spacing={4}>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold" sx={{ textAlign: 'left' }}>
                Company
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                About
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                Jobs
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ textAlign: 'left' }}>
                For the Record
              </Typography>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold" sx={{ textAlign: 'left' }}>
                Communities
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                For Artists
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                Developers
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ textAlign: 'left' }}>
                Advertising
              </Typography>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold" sx={{ textAlign: 'left' }}>
                Useful Links
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                Support
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                Mobile App
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ textAlign: 'left' }}>
                Web Player
              </Typography>
            </Grid>
            <Grid item xs={6} sm={6} md={3}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold" sx={{ textAlign: 'left' }}>
                Credits
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                Data from Deezer API
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                Built with React & Django
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ textAlign: 'left' }}>
                Music Visualizer
              </Typography>
            </Grid>
          </Grid>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 4, display: 'block', textAlign: 'center' }}>
            © 2026 Spotify Clone. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;