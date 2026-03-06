import React, { useState, useEffect } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  IconButton, 
  Avatar, 
  Menu, 
  MenuItem, 
  Divider, 
  useTheme, 
  alpha, 
  InputBase, 
  Badge, 
  Tooltip
} from '@mui/material';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import QueueMusicIcon from '@mui/icons-material/QueueMusic';
import SearchIcon from '@mui/icons-material/Search';
import HomeIcon from '@mui/icons-material/Home';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

const Navbar = () => {
  const theme = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 20;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrolled]);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <AppBar 
      position="sticky" 
      elevation={scrolled ? 4 : 0}
      sx={{ 
        bgcolor: scrolled 
          ? alpha(theme.palette.background.default, 0.95) 
          : 'transparent',
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        borderBottom: scrolled ? '1px solid' : 'none',
        borderColor: alpha(theme.palette.primary.main, 0.2),
        transition: 'all 0.3s ease',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Logo Section */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            component={RouterLink}
            to="/"
            sx={{
              mr: 2,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.2),
              }
            }}
          >
            <MusicNoteIcon sx={{ color: 'primary.main' }} />
          </IconButton>
          
          {/* Navigation Links - Home only since search is in search bar */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            <Button
              component={RouterLink}
              to="/"
              startIcon={<HomeIcon />}
              sx={{
                color: isActive('/') ? 'primary.main' : 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                }
              }}
            >
              Home
            </Button>
          </Box>
        </Box>

        {/* Search Bar */}
        <Box 
          component="form"
          onSubmit={handleSearch}
          sx={{ 
            display: { xs: 'none', md: 'block' },
            position: 'relative',
            width: '300px',
          }}
        >
          <Box
            sx={{
              position: 'relative',
              borderRadius: 20,
              bgcolor: alpha(theme.palette.common.white, 0.1),
              '&:hover': {
                bgcolor: alpha(theme.palette.common.white, 0.15),
              },
              transition: 'all 0.2s',
            }}
          >
            <Box
              sx={{
                px: 2,
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                position: 'absolute',
                pointerEvents: 'none',
                color: 'text.secondary',
              }}
            >
              <SearchIcon />
            </Box>
            <InputBase
              placeholder="What do you want to listen to?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                color: 'white',
                width: '100%',
                '& .MuiInputBase-input': {
                  py: 1,
                  pl: '50px',
                  pr: 2,
                  height: '40px',
                  boxSizing: 'border-box',
                  '&::placeholder': {
                    color: 'text.secondary',
                    opacity: 0.8,
                  },
                },
              }}
            />
          </Box>
        </Box>

        {/* Right Section - User Menu */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {user ? (
            <>
              {/* Mobile Search Icon */}
              <IconButton 
                sx={{ display: { xs: 'flex', md: 'none' } }}
                onClick={() => navigate('/search')}
              >
                <SearchIcon />
              </IconButton>

              {/* Notifications */}
              <Tooltip title="Notifications">
                <IconButton>
                  <Badge badgeContent={3} color="primary">
                    <NotificationsNoneIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* Playlists Button */}
              <Tooltip title="Your Playlists">
                <IconButton
                  component={RouterLink}
                  to="/playlists"
                  sx={{
                    bgcolor: isActive('/playlists') 
                      ? alpha(theme.palette.primary.main, 0.2)
                      : 'transparent',
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                    }
                  }}
                >
                  <QueueMusicIcon />
                </IconButton>
              </Tooltip>

              {/* Favorites Button */}
              <Tooltip title="Liked Songs">
                <IconButton
                  component={RouterLink}
                  to="/favorites"
                  sx={{
                    bgcolor: isActive('/favorites') 
                      ? alpha(theme.palette.primary.main, 0.2)
                      : 'transparent',
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                    }
                  }}
                >
                  <FavoriteIcon />
                </IconButton>
              </Tooltip>

              {/* User Menu */}
              <Box>
                <Button
                  onClick={handleMenuOpen}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    p: 0.5,
                    pl: 1,
                    borderRadius: 20,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.2),
                    }
                  }}
                >
                  <Avatar 
                    sx={{ 
                      width: 28, 
                      height: 28,
                      bgcolor: 'primary.main',
                      fontSize: '0.875rem',
                    }}
                  >
                    {user.username?.charAt(0).toUpperCase() || 'U'}
                  </Avatar>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      display: { xs: 'none', sm: 'block' },
                      maxWidth: '100px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {user.username}
                  </Typography>
                  <ArrowDropDownIcon sx={{ fontSize: 20 }} />
                </Button>
                
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                  onClick={handleMenuClose}
                  PaperProps={{
                    sx: {
                      mt: 1.5,
                      minWidth: 200,
                      bgcolor: alpha(theme.palette.background.paper, 0.95),
                      backdropFilter: 'blur(10px)',
                      border: '1px solid',
                      borderColor: alpha(theme.palette.primary.main, 0.2),
                      borderRadius: 2,
                    }
                  }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {user.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <MenuItem onClick={handleMenuClose} sx={{ gap: 2 }}>
                    <PersonIcon fontSize="small" />
                    <Typography variant="body2">Profile</Typography>
                  </MenuItem>
                  <MenuItem onClick={handleMenuClose} sx={{ gap: 2 }}>
                    <SettingsIcon fontSize="small" />
                    <Typography variant="body2">Settings</Typography>
                  </MenuItem>
                  <Divider sx={{ my: 1 }} />
                  <MenuItem onClick={handleLogout} sx={{ gap: 2, color: 'error.main' }}>
                    <LogoutIcon fontSize="small" />
                    <Typography variant="body2">Logout</Typography>
                  </MenuItem>
                </Menu>
              </Box>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button 
                color="inherit" 
                component={RouterLink} 
                to="/login"
                sx={{
                  borderRadius: 20,
                  px: 3,
                }}
              >
                Log In
              </Button>
              <Button 
                variant="contained" 
                color="primary" 
                component={RouterLink} 
                to="/signup"
                sx={{
                  borderRadius: 20,
                  px: 3,
                }}
              >
                Sign Up
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;