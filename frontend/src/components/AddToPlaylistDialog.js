import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  Button,
  Typography,
  Box,
  CircularProgress,
  IconButton,
  Divider,
  useTheme,
  alpha,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import LibraryMusicIcon from '@mui/icons-material/LibraryMusic';
import CheckIcon from '@mui/icons-material/Check';
import { usePlaylists } from '../context/PlaylistContext';

const AddToPlaylistDialog = ({ open, onClose, track, onAdd }) => {
  const theme = useTheme();
  const { playlists, loading, addTrackToPlaylist } = usePlaylists();
  const [adding, setAdding] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  const [successPlaylistId, setSuccessPlaylistId] = useState(null);

  const handleAddToPlaylist = async (playlist) => {
    setAdding(true);
    setSelectedPlaylistId(playlist.id);
    
    const trackData = {
      track_id: track.id,
      track_name: track.name,
      artist_name: track.artist_names || track.artists?.join(', ') || 'Unknown Artist',
      album_name: track.album || 'Unknown Album',
      album_image_url: track.album_image || '',
      preview_url: track.preview_url || '',
    };
    
    const result = await addTrackToPlaylist(playlist.id, trackData);
    setAdding(false);
    setSelectedPlaylistId(null);
    
    if (result.success) {
      setSuccessPlaylistId(playlist.id);
      setTimeout(() => {
        setSuccessPlaylistId(null);
        if (onAdd) onAdd(playlist.id);
        onClose();
      }, 1000);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: alpha(theme.palette.background.paper, 0.95),
          backdropFilter: 'blur(10px)',
          borderRadius: 3,
          border: '1px solid',
          borderColor: alpha(theme.palette.primary.main, 0.2),
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        pb: 2,
      }}>
        <Box display="flex" alignItems="center" gap={1}>
          <PlaylistAddIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" fontWeight="bold">
            Add to Playlist
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {/* Track Info */}
        {track && (
          <Box 
            sx={{ 
              mb: 3, 
              p: 2, 
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            {track.album_image ? (
              <img 
                src={track.album_image} 
                alt={track.album}
                style={{ 
                  width: 50, 
                  height: 50, 
                  borderRadius: 4,
                  objectFit: 'cover',
                }}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/50';
                }}
              />
            ) : (
              <Box 
                sx={{ 
                  width: 50, 
                  height: 50, 
                  bgcolor: alpha(theme.palette.primary.main, 0.2),
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LibraryMusicIcon sx={{ color: 'primary.main', fontSize: 30 }} />
              </Box>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography 
                variant="subtitle2" 
                fontWeight="bold"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {track.name}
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
                {track.artist_names || track.artists?.join(', ') || 'Unknown Artist'} • {track.album || 'Unknown Album'}
              </Typography>
            </Box>
          </Box>
        )}
        
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress size={40} sx={{ color: 'primary.main' }} />
          </Box>
        ) : playlists.length === 0 ? (
          <Box 
            p={4} 
            textAlign="center"
            sx={{
              bgcolor: alpha(theme.palette.background.default, 0.5),
              borderRadius: 2,
            }}
          >
            <LibraryMusicIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No playlists yet
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Create your first playlist to start adding tracks!
            </Typography>
            <Button 
              variant="contained" 
              onClick={onClose}
              sx={{ borderRadius: 20 }}
            >
              Close
            </Button>
          </Box>
        ) : (
          <List sx={{ 
            maxHeight: 300, 
            overflow: 'auto',
            '&::-webkit-scrollbar': {
              width: '8px',
            },
            '&::-webkit-scrollbar-track': {
              background: alpha(theme.palette.common.white, 0.05),
              borderRadius: 4,
            },
            '&::-webkit-scrollbar-thumb': {
              background: alpha(theme.palette.primary.main, 0.3),
              borderRadius: 4,
              '&:hover': {
                background: alpha(theme.palette.primary.main, 0.5),
              },
            },
          }}>
            {playlists.map((playlist, index) => (
              <React.Fragment key={playlist.id}>
                <ListItem 
                  disablePadding 
                  sx={{ 
                    borderRadius: 2,
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                    }
                  }}
                >
                  <ListItemButton 
                    onClick={() => handleAddToPlaylist(playlist)}
                    disabled={adding && selectedPlaylistId === playlist.id}
                    sx={{ borderRadius: 2 }}
                  >
                    <ListItemAvatar>
                      <Avatar 
                        src={playlist.cover_image}
                        sx={{ 
                          bgcolor: alpha(theme.palette.primary.main, 0.2),
                          border: '2px solid',
                          borderColor: alpha(theme.palette.primary.main, 0.3),
                        }}
                      >
                        <LibraryMusicIcon sx={{ fontSize: 20 }} />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText 
                      primary={
                        <Typography variant="body2" fontWeight="medium">
                          {playlist.name}
                        </Typography>
                      }
                      secondary={`${playlist.track_count || 0} ${playlist.track_count === 1 ? 'track' : 'tracks'}`}
                      secondaryTypographyProps={{ variant: 'caption' }}
                    />
                    {adding && selectedPlaylistId === playlist.id ? (
                      <CircularProgress size={20} sx={{ ml: 2 }} />
                    ) : successPlaylistId === playlist.id ? (
                      <CheckIcon sx={{ ml: 2, color: 'success.main' }} />
                    ) : null}
                  </ListItemButton>
                </ListItem>
                {index < playlists.length - 1 && (
                  <Divider 
                    sx={{ 
                      my: 0.5, 
                      borderColor: alpha(theme.palette.divider, 0.1),
                    }} 
                  />
                )}
              </React.Fragment>
            ))}
          </List>
        )}
      </DialogContent>

      <DialogActions sx={{ 
        p: 2,
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
      }}>
        <Button 
          onClick={onClose}
          variant="outlined"
          sx={{ 
            borderRadius: 20,
            px: 3,
            borderColor: alpha(theme.palette.common.white, 0.2),
            '&:hover': {
              borderColor: 'primary.main',
            }
          }}
        >
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddToPlaylistDialog;