import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Avatar,
  IconButton,
  Typography,
  Alert,
  CircularProgress,
  useTheme,
  alpha,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Paper,
} from '@mui/material';
import { 
  PhotoCamera as PhotoCameraIcon, 
  Delete as DeleteIcon,
  Close as CloseIcon,
  AddPhotoAlternate as AddPhotoIcon,
  Link as LinkIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';

const CreatePlaylistDialog = ({ open, onClose, onCreate }) => {
  const theme = useTheme();
  const [playlistData, setPlaylistData] = useState({
    name: '',
    description: '',
    cover_image: null,
    cover_image_url: '',
  });
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadMethod, setUploadMethod] = useState('url');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setPlaylistData({
      ...playlistData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image must be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setError('File must be an image (JPEG, PNG, GIF, etc.)');
        return;
      }

      setError('');
      setPlaylistData({
        ...playlistData,
        cover_image: file,
        cover_image_url: '',
      });
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (e) => {
    setPlaylistData({
      ...playlistData,
      cover_image_url: e.target.value,
      cover_image: null,
    });
    setPreviewUrl(e.target.value);
  };

  const handleRemoveImage = () => {
    setPlaylistData({
      ...playlistData,
      cover_image: null,
      cover_image_url: '',
    });
    setPreviewUrl('');
  };

  const handleSubmit = async () => {
    if (!playlistData.name.trim()) {
      setError('Playlist name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('name', playlistData.name);
      formData.append('description', playlistData.description);
      
      if (uploadMethod === 'file' && playlistData.cover_image) {
        formData.append('cover_image', playlistData.cover_image);
      } else if (uploadMethod === 'url' && playlistData.cover_image_url) {
        formData.append('cover_image_url', playlistData.cover_image_url);
      }
      
      // Log FormData contents for debugging
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
      }
      
      const result = await onCreate(formData);
      
      if (result.success) {
        setPlaylistData({ name: '', description: '', cover_image: null, cover_image_url: '' });
        setPreviewUrl('');
        setError('');
        onClose();
      } else {
        setError(result.error || 'Failed to create playlist');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPlaylistData({ name: '', description: '', cover_image: null, cover_image_url: '' });
    setPreviewUrl('');
    setError('');
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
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
          <AddPhotoIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" fontWeight="bold">
            Create New Playlist
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Box sx={{ mt: 0 }}>
          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.error.main, 0.1),
                border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
              }} 
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          )}

          {/* Cover Image Preview */}
          <Paper
            elevation={0}
            sx={{
              mb: 3,
              p: 2,
              bgcolor: alpha(theme.palette.background.default, 0.5),
              borderRadius: 2,
              border: `1px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
            }}
          >
            <Box display="flex" justifyContent="center" mb={2} position="relative">
              <Avatar
                src={previewUrl}
                variant="rounded"
                sx={{ 
                  width: 180, 
                  height: 180, 
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  border: '3px solid',
                  borderColor: previewUrl ? 'primary.main' : alpha(theme.palette.primary.main, 0.3),
                  boxShadow: previewUrl ? `0 4px 15px ${alpha(theme.palette.primary.main, 0.4)}` : 'none',
                }}
              >
                {!previewUrl && (
                  <AddPhotoIcon sx={{ fontSize: 40, color: alpha(theme.palette.primary.main, 0.5) }} />
                )}
              </Avatar>
              {previewUrl && (
                <IconButton
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 0,
                    right: 'calc(50% - 90px)',
                    bgcolor: alpha(theme.palette.error.main, 0.9),
                    color: 'white',
                    '&:hover': { 
                      bgcolor: theme.palette.error.main,
                      transform: 'scale(1.1)',
                    },
                    transition: 'all 0.2s',
                  }}
                  onClick={handleRemoveImage}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              )}
            </Box>

            {/* Upload Method Selection */}
            <FormControl component="fieldset" sx={{ width: '100%' }}>
              <RadioGroup
                row
                value={uploadMethod}
                onChange={(e) => setUploadMethod(e.target.value)}
                sx={{ justifyContent: 'center', gap: 2 }}
              >
                <FormControlLabel
                  value="url"
                  control={<Radio />}
                  label={
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <LinkIcon fontSize="small" />
                      <Typography variant="body2">URL</Typography>
                    </Box>
                  }
                  sx={{
                    bgcolor: uploadMethod === 'url' ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                    borderRadius: 2,
                    px: 1,
                  }}
                />
                <FormControlLabel
                  value="file"
                  control={<Radio />}
                  label={
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <UploadIcon fontSize="small" />
                      <Typography variant="body2">Upload</Typography>
                    </Box>
                  }
                  sx={{
                    bgcolor: uploadMethod === 'file' ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                    borderRadius: 2,
                    px: 1,
                  }}
                />
              </RadioGroup>
            </FormControl>

            {/* URL Input */}
            {uploadMethod === 'url' && (
              <Box sx={{ mt: 2 }}>
                <TextField
                  name="cover_image_url"
                  label="Cover Image URL"
                  fullWidth
                  size="small"
                  value={playlistData.cover_image_url}
                  onChange={handleUrlChange}
                  placeholder="https://example.com/image.jpg"
                  InputProps={{
                    startAdornment: (
                      <LinkIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.common.white, 0.05),
                    }
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Enter a URL for the playlist cover image
                </Typography>
              </Box>
            )}

            {/* File Upload */}
            {uploadMethod === 'file' && (
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="raised-button-file"
                  type="file"
                  onChange={handleFileChange}
                />
                <label htmlFor="raised-button-file">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<PhotoCameraIcon />}
                    sx={{
                      borderRadius: 20,
                      px: 3,
                      borderColor: alpha(theme.palette.primary.main, 0.5),
                      '&:hover': {
                        borderColor: theme.palette.primary.main,
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                      }
                    }}
                  >
                    Choose Image from Computer
                  </Button>
                </label>
                {playlistData.cover_image && (
                  <Paper 
                    elevation={0}
                    sx={{ 
                      mt: 2,
                      p: 1,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1,
                    }}
                  >
                    <Typography variant="caption" color="primary.main">
                      Selected: {playlistData.cover_image.name}
                    </Typography>
                    <IconButton size="small" onClick={handleRemoveImage}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Paper>
                )}
              </Box>
            )}
          </Paper>

          {/* Playlist Name Input */}
          <TextField
            autoFocus
            name="name"
            label="Playlist Name"
            fullWidth
            required
            value={playlistData.name}
            onChange={handleChange}
            sx={{ 
              mb: 2.5,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: alpha(theme.palette.common.white, 0.05),
              }
            }}
            InputLabelProps={{
              sx: {
                '&.Mui-focused': {
                  color: 'primary.main',
                }
              }
            }}
          />

          {/* Playlist Description Input */}
          <TextField
            name="description"
            label="Description"
            fullWidth
            multiline
            rows={3}
            value={playlistData.description}
            onChange={handleChange}
            sx={{ 
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: alpha(theme.palette.common.white, 0.05),
              }
            }}
            InputLabelProps={{
              sx: {
                '&.Mui-focused': {
                  color: 'primary.main',
                }
              }
            }}
            placeholder="Add an optional description for your playlist"
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ 
        p: 3,
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        gap: 1,
      }}>
        <Button 
          onClick={handleClose} 
          disabled={loading}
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
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={!playlistData.name.trim() || loading}
          sx={{ 
            borderRadius: 20,
            px: 4,
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
            '&:hover': {
              transform: 'scale(1.05)',
            },
            transition: 'all 0.2s',
          }}
        >
          {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Create Playlist'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreatePlaylistDialog;