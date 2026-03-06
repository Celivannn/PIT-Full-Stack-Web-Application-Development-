import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Button,
  CircularProgress,
  Alert,
  Paper,
  useTheme,
  alpha,
  IconButton,
  InputAdornment,
  TextField,
  Menu,
  MenuItem,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import SortIcon from '@mui/icons-material/Sort';
import GridViewIcon from '@mui/icons-material/GridView';
import ViewListIcon from '@mui/icons-material/ViewList';
import LibraryMusicIcon from '@mui/icons-material/LibraryMusic';
import PlaylistPlayIcon from '@mui/icons-material/PlaylistPlay';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import { usePlaylists } from '../context/PlaylistContext';
import PlaylistCard from '../components/PlaylistCard';
import CreatePlaylistDialog from '../components/CreatePlaylistDialog';
import EditPlaylistDialog from '../components/EditPlaylistDialog';
import { useNavigate } from 'react-router-dom';

const Playlists = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { playlists, loading, error, createPlaylist, updatePlaylist, deletePlaylist } = usePlaylists();
  
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState('grid');
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [featuredPlaylists, setFeaturedPlaylists] = useState([]);

  // Mock categories for filtering
  const categories = [
    { id: 'all', label: 'All Playlists', icon: <LibraryMusicIcon /> },
    { id: 'recent', label: 'Recently Added', icon: <PlaylistPlayIcon /> },
    { id: 'popular', label: 'Most Played', icon: <WhatshotIcon /> },
  ];

  // Create featured playlists from user's playlists
  useEffect(() => {
    if (playlists.length > 0) {
      const featured = playlists
        .sort((a, b) => (b.track_count || 0) - (a.track_count || 0))
        .slice(0, 3)
        .map((playlist, index) => ({
          ...playlist,
          featured: true,
          gradient: index === 0 ? 'linear-gradient(135deg, #450af5, #c4efd9)' :
                    index === 1 ? 'linear-gradient(135deg, #1db954, #191414)' :
                    'linear-gradient(135deg, #ff7e5f, #feb47b)',
        }));
      setFeaturedPlaylists(featured);
    }
  }, [playlists]);

  const handleCreatePlaylist = async (playlistData) => {
    const result = await createPlaylist(playlistData);
    if (result.success) {
      setCreateDialogOpen(false);
    }
    return result;
  };

  const handleEditPlaylist = async (id, playlistData) => {
    const result = await updatePlaylist(id, playlistData);
    if (result.success) {
      setEditDialogOpen(false);
      setEditingPlaylist(null);
    }
    return result;
  };

  const handleDeletePlaylist = async (id) => {
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      await deletePlaylist(id);
    }
  };

  const openEditDialog = (playlist) => {
    setEditingPlaylist(playlist);
    setEditDialogOpen(true);
  };

  const handleSortClick = (event) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchorEl(null);
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleSortChange = (sortValue) => {
    setSortBy(sortValue);
    handleSortClose();
  };

  // Filter and sort playlists
  const filteredPlaylists = playlists.filter(playlist => {
    // Search filter
    const matchesSearch = playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (playlist.description && playlist.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Category filter
    if (selectedCategory === 'all') return matchesSearch;
    if (selectedCategory === 'recent') return matchesSearch; // You can add date logic here
    if (selectedCategory === 'popular') return (playlist.track_count || 0) > 10;
    
    return matchesSearch;
  });

  // Sort playlists
  const sortedPlaylists = [...filteredPlaylists].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    } else if (sortBy === 'tracks') {
      return (b.track_count || 0) - (a.track_count || 0);
    } else if (sortBy === 'recent') {
      return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
    }
    return 0;
  });

  const totalTracks = playlists.reduce((sum, playlist) => sum + (playlist.track_count || 0), 0);

  if (loading && playlists.length === 0) {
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
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Header Section */}
        <Box 
          sx={{ 
            mb: 4,
            p: 3,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.8)} 0%, ${alpha(theme.palette.secondary.dark, 0.4)} 100%)`,
            border: '1px solid',
            borderColor: alpha(theme.palette.common.white, 0.1),
            backdropFilter: 'blur(10px)',
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
            <Box>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Your Playlists
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'} • {totalTracks} tracks
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialogOpen(true)}
              sx={{
                borderRadius: 20,
                px: 4,
                py: 1,
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                '&:hover': {
                  transform: 'scale(1.05)',
                },
                transition: 'all 0.2s',
              }}
            >
              Create Playlist
            </Button>
          </Box>
        </Box>

        {/* Featured Playlists */}
        {featuredPlaylists.length > 0 && (
          <Box mb={4}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Featured Playlists
            </Typography>
            <Grid container spacing={2}>
              {featuredPlaylists.map((playlist) => (
                <Grid item xs={12} md={4} key={playlist.id}>
                  <Paper
                    sx={{
                      p: 3,
                      background: playlist.gradient,
                      color: 'white',
                      cursor: 'pointer',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                      },
                    }}
                    onClick={() => navigate(`/playlist/${playlist.id}`)}
                  >
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      {playlist.name}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }} gutterBottom>
                      {playlist.description || 'Curated just for you'}
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.6 }}>
                      {playlist.track_count || 0} tracks
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Search and Filter Bar */}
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
                placeholder="Search your playlists..."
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
                {/* Category Chips */}
                <Box display="flex" gap={1} flexWrap="wrap">
                  {categories.map((category) => (
                    <Chip
                      key={category.id}
                      icon={category.icon}
                      label={category.label}
                      onClick={() => setSelectedCategory(category.id)}
                      color={selectedCategory === category.id ? 'primary' : 'default'}
                      sx={{
                        bgcolor: selectedCategory === category.id 
                          ? 'primary.main' 
                          : alpha(theme.palette.common.white, 0.1),
                        '&:hover': {
                          bgcolor: selectedCategory === category.id 
                            ? 'primary.dark' 
                            : alpha(theme.palette.common.white, 0.15),
                        },
                      }}
                    />
                  ))}
                </Box>

                {/* Sort Button */}
                <IconButton 
                  onClick={handleSortClick}
                  sx={{
                    bgcolor: alpha(theme.palette.common.white, 0.1),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.common.white, 0.15),
                    }
                  }}
                >
                  <SortIcon />
                </IconButton>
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
                    Recently Updated
                  </MenuItem>
                  <MenuItem onClick={() => handleSortChange('name')} selected={sortBy === 'name'}>
                    Name
                  </MenuItem>
                  <MenuItem onClick={() => handleSortChange('tracks')} selected={sortBy === 'tracks'}>
                    Most Tracks
                  </MenuItem>
                </Menu>

                {/* View Mode Toggle */}
                <IconButton 
                  onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                  sx={{
                    bgcolor: alpha(theme.palette.common.white, 0.1),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.common.white, 0.15),
                    }
                  }}
                >
                  {viewMode === 'grid' ? <GridViewIcon /> : <ViewListIcon />}
                </IconButton>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.error.main, 0.1),
              border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
            }}
          >
            {error}
          </Alert>
        )}

        {/* Playlists Grid */}
        {sortedPlaylists.length === 0 ? (
          <Paper 
            sx={{ 
              p: 8, 
              textAlign: 'center',
              bgcolor: alpha(theme.palette.background.paper, 0.5),
              backdropFilter: 'blur(10px)',
              borderRadius: 4,
            }}
          >
            <LibraryMusicIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              {searchQuery ? 'No playlists found' : 'No playlists yet'}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {searchQuery 
                ? `No playlists match "${searchQuery}"` 
                : 'Create your first playlist to start organizing your music!'}
            </Typography>
            {!searchQuery && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setCreateDialogOpen(true)}
                sx={{
                  borderRadius: 20,
                  px: 4,
                }}
              >
                Create Playlist
              </Button>
            )}
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {sortedPlaylists.map((playlist) => (
              <Grid 
                key={playlist.id} 
                item 
                xs={12} 
                sm={viewMode === 'grid' ? 6 : 12} 
                md={viewMode === 'grid' ? 4 : 12} 
                lg={viewMode === 'grid' ? 3 : 12}
              >
                <PlaylistCard
                  playlist={playlist}
                  onEdit={openEditDialog}
                  onDelete={handleDeletePlaylist}
                  viewMode={viewMode}
                />
              </Grid>
            ))}
          </Grid>
        )}

        {/* Dialogs */}
        <CreatePlaylistDialog
          open={createDialogOpen}
          onClose={() => setCreateDialogOpen(false)}
          onCreate={handleCreatePlaylist}
        />

        <EditPlaylistDialog
          open={editDialogOpen}
          onClose={() => {
            setEditDialogOpen(false);
            setEditingPlaylist(null);
          }}
          onEdit={handleEditPlaylist}
          playlist={editingPlaylist}
        />
      </Container>
    </Box>
  );
};

export default Playlists;