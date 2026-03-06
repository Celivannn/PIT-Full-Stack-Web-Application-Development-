import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  IconButton,
  Button,
  CircularProgress,
  Alert,
  Avatar,
  Chip,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DeleteIcon from '@mui/icons-material/Delete';
import { usePlaylists } from '../context/PlaylistContext';
import TrackCard from '../components/TrackCard';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

const PlaylistDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    currentPlaylist, 
    getPlaylist, 
    loading, 
    removeTrackFromPlaylist, 
    reorderTracks 
  } = usePlaylists();
  
  const [playingTrack, setPlayingTrack] = useState(null);
  const [tracks, setTracks] = useState([]);

  useEffect(() => {
    loadPlaylist();
  }, [id]);

  const loadPlaylist = async () => {
    const playlist = await getPlaylist(id);
    if (playlist) {
      setTracks(playlist.tracks || []);
    }
  };

  const handlePlayPause = (track) => {
    if (playingTrack?.id === track.id) {
      setPlayingTrack(null);
    } else {
      setPlayingTrack(track);
    }
  };

  const handleRemoveTrack = async (track) => {
    const result = await removeTrackFromPlaylist(id, track.id);
    if (result.success) {
      setTracks(tracks.filter(t => t.id !== track.id));
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(tracks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setTracks(items);

    // Update positions on server
    const trackOrder = items.map(t => t.id);
    await reorderTracks(id, trackOrder);
  };

  if (loading && !currentPlaylist) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!currentPlaylist) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">Playlist not found</Alert>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/playlists')}
          sx={{ mt: 2 }}
        >
          Back to Playlists
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 10 }}>
      <IconButton onClick={() => navigate('/playlists')} sx={{ mb: 2 }}>
        <ArrowBackIcon />
      </IconButton>

      <Paper sx={{ p: 3, mb: 3, bgcolor: 'background.paper' }}>
        <Box display="flex" alignItems="center" gap={3}>
          <Avatar
            src={currentPlaylist.cover_image}
            variant="rounded"
            sx={{ width: 120, height: 120 }}
          />
          <Box>
            <Typography variant="h4" gutterBottom>
              {currentPlaylist.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {currentPlaylist.description || 'No description'}
            </Typography>
            <Chip label={`${tracks.length} tracks`} size="small" />
          </Box>
        </Box>
      </Paper>

      {tracks.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            No tracks in this playlist yet
          </Typography>
        </Paper>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="tracks">
            {(provided) => (
              <Box {...provided.droppableProps} ref={provided.innerRef}>
                {tracks.map((track, index) => (
                  <Draggable 
                    key={track.id} 
                    draggableId={String(track.id)} 
                    index={index}
                  >
                    {(provided) => (
                      <Box
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <TrackCard
                          track={{
                            id: track.track_id,
                            name: track.track_name,
                            artists: [track.artist_name],
                            artist_names: track.artist_name,
                            album: track.album_name,
                            album_image: track.album_image_url,
                            preview_url: track.preview_url,
                          }}
                          isPlaying={playingTrack?.id === track.id}
                          onPlayPause={handlePlayPause}
                          isFavorite={false}
                          onFavorite={() => handleRemoveTrack(track)}
                          customActions={
                            <IconButton 
                              color="error"
                              onClick={() => handleRemoveTrack(track)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          }
                        />
                      </Box>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Box>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </Container>
  );
};

export default PlaylistDetail;  