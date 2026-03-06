import React from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  CardActions,
  IconButton,
  Box,
  Menu,
  MenuItem,
  useTheme,
  alpha,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LibraryMusicIcon from '@mui/icons-material/LibraryMusic';
import { useNavigate } from 'react-router-dom';

const PlaylistCard = ({ playlist, onDelete, onEdit, viewMode = 'grid' }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [imageError, setImageError] = React.useState(false);
  const open = Boolean(anchorEl);

  // Default placeholder
  const placeholderImage = 'https://via.assets.so/img.jpg?w=200&h=200&tc=#1DB954&bg=#181818&t=Playlist';

  // Get the correct image URL
  const getImageUrl = () => {
    if (imageError) {
      return placeholderImage;
    }
    
    if (playlist.cover_image) {
      if (playlist.cover_image.startsWith('http')) {
        return playlist.cover_image;
      }
      return playlist.cover_image;
    } else if (playlist.cover_image_url) {
      return playlist.cover_image_url;
    } else if (playlist.cover_url) {
      return playlist.cover_url;
    }
    return placeholderImage;
  };

  const handleImageError = () => {
    console.log('❌ Image failed to load:', getImageUrl());
    setImageError(true);
  };

  const handleClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    handleClose();
    onEdit(playlist);
  };

  const handleDelete = () => {
    handleClose();
    onDelete(playlist.id);
  };

  const handleView = () => {
    navigate(`/playlist/${playlist.id}`);
  };

  const handlePlay = (e) => {
    e.stopPropagation();
    console.log('Play playlist:', playlist.name);
  };

  // Grid view layout
  if (viewMode === 'grid') {
    return (
      <Card 
        sx={{ 
          bgcolor: alpha(theme.palette.background.paper, 0.7),
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease',
          borderRadius: 2,
          border: '1px solid',
          borderColor: alpha(theme.palette.common.white, 0.1),
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          cursor: 'pointer',
          '&:hover': {
            transform: 'translateY(-4px)',
            bgcolor: alpha(theme.palette.background.paper, 0.9),
            borderColor: theme.palette.primary.main,
            boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.4)}`,
          }
        }}
      >
        <Box sx={{ position: 'relative', pt: '100%' }} onClick={handleView}>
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
            image={getImageUrl()}
            alt={playlist.name}
            onError={handleImageError}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              bgcolor: theme.palette.primary.main,
              borderRadius: '50%',
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
              transition: 'opacity 0.2s, transform 0.2s',
              transform: 'scale(0.8)',
              '&:hover': {
                transform: 'scale(1)',
              },
              '.MuiCard-root:hover &': {
                opacity: 0.9,
                transform: 'scale(1)',
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              handlePlay(e);
            }}
          >
            <PlayArrowIcon sx={{ color: 'white', fontSize: 24 }} />
          </Box>
        </Box>
        
        <CardContent 
          onClick={handleView}
          sx={{ 
            flex: 1,
            px: 1.5, 
            py: 1.5,
            '&:last-child': { pb: 1.5 }
          }}
        >
          <Typography 
            variant="subtitle2" 
            fontWeight="bold"
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              mb: 0.5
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
              display: 'block',
              mb: 0.5
            }}
          >
            {playlist.description || 'No description'}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {playlist.track_count || 0} {playlist.track_count === 1 ? 'track' : 'tracks'}
          </Typography>
        </CardContent>
        
        <CardActions disableSpacing sx={{ px: 1.5, pb: 1.5, pt: 0 }}>
          <Box sx={{ flexGrow: 1 }} />
          <IconButton 
            aria-label="settings"
            onClick={handleClick}
            size="small"
            sx={{
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
              }
            }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            PaperProps={{
              sx: {
                bgcolor: alpha(theme.palette.background.paper, 0.95),
                backdropFilter: 'blur(10px)',
                border: '1px solid',
                borderColor: alpha(theme.palette.primary.main, 0.2),
                borderRadius: 2,
                minWidth: 150,
              }
            }}
          >
            <MenuItem onClick={handleEdit} sx={{ gap: 1 }}>
              <EditIcon fontSize="small" />
              <Typography variant="body2">Edit</Typography>
            </MenuItem>
            <MenuItem 
              onClick={handleDelete} 
              sx={{ 
                gap: 1,
                color: theme.palette.error.main,
                '&:hover': {
                  bgcolor: alpha(theme.palette.error.main, 0.1),
                }
              }}
            >
              <DeleteIcon fontSize="small" />
              <Typography variant="body2">Delete</Typography>
            </MenuItem>
          </Menu>
        </CardActions>
      </Card>
    );
  }

  // List view layout
  return (
    <Card 
      sx={{ 
        display: 'flex',
        alignItems: 'center',
        mb: 0.5,
        bgcolor: alpha(theme.palette.background.paper, 0.5),
        backdropFilter: 'blur(5px)',
        borderRadius: 1,
        border: '1px solid',
        borderColor: alpha(theme.palette.common.white, 0.05),
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          borderColor: alpha(theme.palette.primary.main, 0.3),
        }
      }}
      onClick={handleView}
    >
      <CardMedia
        component="img"
        sx={{ width: 60, height: 60, borderRadius: 1, m: 0.5 }}
        image={getImageUrl()}
        alt={playlist.name}
        onError={handleImageError}
      />
      
      <Box sx={{ 
        flex: 1,
        ml: 1.5,
        minWidth: 0,
      }}>
        <Typography 
          variant="body2" 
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
            display: 'block',
          }}
        >
          {playlist.track_count || 0} tracks • {playlist.description || 'Playlist'}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 1 }}>
        <IconButton 
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            handlePlay(e);
          }}
          sx={{
            color: 'primary.main',
            '&:hover': {
              bgcolor: alpha(theme.palette.primary.main, 0.1),
            }
          }}
        >
          <PlayArrowIcon fontSize="small" />
        </IconButton>

        <IconButton 
          size="small"
          onClick={handleClick}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              color: 'primary.main',
            }
          }}
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          PaperProps={{
            sx: {
              bgcolor: alpha(theme.palette.background.paper, 0.95),
              backdropFilter: 'blur(10px)',
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.2),
              borderRadius: 2,
              minWidth: 150,
            }
          }}
        >
          <MenuItem onClick={handleEdit} sx={{ gap: 1 }}>
            <EditIcon fontSize="small" />
            <Typography variant="body2">Edit</Typography>
          </MenuItem>
          <MenuItem 
            onClick={handleDelete} 
            sx={{ 
              gap: 1,
              color: theme.palette.error.main,
              '&:hover': {
                bgcolor: alpha(theme.palette.error.main, 0.1),
              }
            }}
          >
            <DeleteIcon fontSize="small" />
            <Typography variant="body2">Delete</Typography>
          </MenuItem>
        </Menu>
      </Box>
    </Card>
  );
};

export default PlaylistCard;