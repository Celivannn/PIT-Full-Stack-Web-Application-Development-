import React from 'react';
import {
  Card,
  CardMedia,
  Typography,
  IconButton,
  Box,
  Menu,
  MenuItem,
  useTheme,
  alpha,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';

const TrackCard = ({ 
  track, 
  isPlaying, 
  onPlayPause, 
  isFavorite, 
  onFavorite,
  onAddToPlaylist,
  customActions,
  showIndex,
  index 
}) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const theme = useTheme();

  // Handle different data formats
  const trackId = track.id || track.spotify_track_id;
  const trackName = track.name || track.track_name;
  const artistName = track.artist_names || track.artist_name || 
                    (track.artists ? track.artists.join(', ') : 'Unknown');
  const albumImage = track.album_image || track.album_image_url;

  const handleMenuClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleAddToPlaylist = () => {
    handleMenuClose();
    if (onAddToPlaylist) {
      onAddToPlaylist(track);
    }
  };

  return (
    <>
      <Card 
        sx={{ 
          display: 'flex', 
          alignItems: 'center',
          width: '100%',
          bgcolor: 'transparent',
          borderRadius: 0.5,
          transition: 'all 0.2s',
          '&:hover': {
            bgcolor: alpha(theme.palette.primary.main, 0.08),
          },
          boxShadow: 'none',
          border: 'none',
          py: 0.3,
        }}
      >
        {showIndex && (
          <Typography 
            sx={{ 
              width: 35, 
              textAlign: 'center',
              color: 'text.secondary',
              fontSize: '0.8rem',
              fontWeight: 'light',
              flexShrink: 0,
            }}
          >
            {index}
          </Typography>
        )}
        
        <CardMedia
          component="img"
          sx={{ 
            width: 40, 
            height: 40, 
            borderRadius: 0.5, 
            ml: showIndex ? 0 : 1,
            flexShrink: 0,
          }}
          image={albumImage || 'https://via.placeholder.com/40'}
          alt={trackName}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/40';
          }}
        />
        
        <Box sx={{ 
          display: 'flex', 
          flex: 1, 
          alignItems: 'center',
          justifyContent: 'space-between',
          ml: 1.5,
          minWidth: 0,
        }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography 
              variant="body2"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: '0.85rem',
                fontWeight: 'medium',
                lineHeight: 1.3,
              }}
            >
              {trackName}
            </Typography>
            <Typography 
              variant="caption" 
              color="text.secondary"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'block',
                fontSize: '0.7rem',
                lineHeight: 1.2,
              }}
            >
              {artistName}
            </Typography>
          </Box>

          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 0.3, 
            ml: 1,
            flexShrink: 0,
          }}>
            <IconButton 
              size="small" 
              onClick={() => onPlayPause({...track, id: trackId})} 
              color="primary"
              sx={{ p: 0.4 }}
            >
              {isPlaying ? 
                <PauseIcon sx={{ fontSize: 18 }} /> : 
                <PlayArrowIcon sx={{ fontSize: 18 }} />
              }
            </IconButton>
            
            {onAddToPlaylist && (
              <IconButton 
                size="small" 
                onClick={handleMenuClick} 
                color="secondary"
                sx={{ p: 0.4 }}
              >
                <MoreVertIcon sx={{ fontSize: 18 }} />
              </IconButton>
            )}
            
            <IconButton 
              size="small" 
              onClick={() => onFavorite({...track, id: trackId})} 
              color="secondary"
              sx={{ p: 0.4 }}
            >
              {isFavorite ? 
                <FavoriteIcon sx={{ fontSize: 18, color: theme.palette.error.main }} /> : 
                <FavoriteBorderIcon sx={{ fontSize: 18 }} />
              }
            </IconButton>
          </Box>
        </Box>
      </Card>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            bgcolor: alpha(theme.palette.background.paper, 0.95),
            backdropFilter: 'blur(10px)',
            border: '1px solid',
            borderColor: alpha(theme.palette.primary.main, 0.2),
            minWidth: 160,
          }
        }}
      >
        <MenuItem onClick={handleAddToPlaylist} sx={{ gap: 1, py: 0.8 }}>
          <PlaylistAddIcon fontSize="small" />
          <Typography variant="body2">Add to Playlist</Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default TrackCard;