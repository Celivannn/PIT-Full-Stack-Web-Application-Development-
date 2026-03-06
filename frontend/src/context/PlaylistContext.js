import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const PlaylistContext = createContext();

export const usePlaylists = () => useContext(PlaylistContext);

export const PlaylistProvider = ({ children }) => {
  const [playlists, setPlaylists] = useState([]);
  const [currentPlaylist, setCurrentPlaylist] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch all playlists
  const fetchPlaylists = async () => {
    setLoading(true);
    try {
      console.log('📋 Fetching playlists...');
      const response = await api.get('/music/playlists/');
      console.log('✅ Playlists fetched:', response.data);
      
      if (Array.isArray(response.data)) {
        setPlaylists(response.data);
      } else if (response.data.results) {
        setPlaylists(response.data.results);
      } else {
        setPlaylists([]);
      }
    } catch (error) {
      console.error('❌ Error fetching playlists:', error);
      toast.error('Failed to load playlists');
    } finally {
      setLoading(false);
    }
  };

  // Get single playlist
  const getPlaylist = async (id) => {
    setLoading(true);
    try {
      console.log(`📋 Fetching playlist ${id}...`);
      const response = await api.get(`/music/playlists/${id}/`);
      console.log('✅ Playlist fetched:', response.data);
      setCurrentPlaylist(response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching playlist:', error);
      toast.error('Failed to load playlist');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Create new playlist
  const createPlaylist = async (playlistData) => {
    try {
      console.log('➕ Creating playlist...');
      
      // Log FormData contents for debugging
      if (playlistData instanceof FormData) {
        console.log('FormData contents:');
        for (let pair of playlistData.entries()) {
          console.log(`  ${pair[0]}: ${pair[1]}`);
        }
      }
      
      const response = await api.post('/music/playlists/', playlistData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('✅ Playlist created:', response.data);
      
      setPlaylists(prev => [...prev, response.data]);
      toast.success('Playlist created!');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Error creating playlist:', error);
      console.error('❌ Error response:', error.response?.data);
      
      let errorMsg = 'Failed to create playlist';
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMsg = error.response.data;
        } else if (error.response.data.error) {
          errorMsg = error.response.data.error;
        } else if (error.response.data.cover_image) {
          errorMsg = `Image error: ${error.response.data.cover_image[0]}`;
        } else {
          errorMsg = JSON.stringify(error.response.data);
        }
      }
      
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Update playlist
  const updatePlaylist = async (id, playlistData) => {
    try {
      console.log(`✏️ Updating playlist ${id}...`);
      
      const response = await api.put(`/music/playlists/${id}/`, playlistData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('✅ Playlist updated:', response.data);
      
      setPlaylists(prev => prev.map(p => p.id === id ? response.data : p));
      if (currentPlaylist?.id === id) {
        setCurrentPlaylist(response.data);
      }
      toast.success('Playlist updated!');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Error updating playlist:', error);
      
      let errorMsg = 'Failed to update playlist';
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMsg = error.response.data;
        } else if (error.response.data.error) {
          errorMsg = error.response.data.error;
        }
      }
      
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Delete playlist
  const deletePlaylist = async (id) => {
    try {
      console.log(`🗑️ Deleting playlist ${id}...`);
      await api.delete(`/music/playlists/${id}/`);
      console.log('✅ Playlist deleted');
      
      setPlaylists(prev => prev.filter(p => p.id !== id));
      if (currentPlaylist?.id === id) {
        setCurrentPlaylist(null);
      }
      toast.success('Playlist deleted!');
      return { success: true };
    } catch (error) {
      console.error('❌ Error deleting playlist:', error);
      toast.error('Failed to delete playlist');
      return { success: false };
    }
  };

  // Add track to playlist
  const addTrackToPlaylist = async (playlistId, trackData) => {
    try {
      console.log(`➕ Adding track to playlist ${playlistId}:`, trackData);
      const response = await api.post(`/music/playlists/${playlistId}/add-track/`, trackData);
      console.log('✅ Track added:', response.data);
      
      if (currentPlaylist?.id === playlistId) {
        await getPlaylist(playlistId);
      }
      
      toast.success('Added to playlist!');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Error adding track:', error);
      
      if (error.response?.status === 400) {
        toast.error('Track already in playlist');
      } else {
        toast.error('Failed to add track');
      }
      return { success: false };
    }
  };

  // Remove track from playlist
  const removeTrackFromPlaylist = async (playlistId, trackId) => {
    try {
      console.log(`🗑️ Removing track ${trackId} from playlist ${playlistId}...`);
      await api.delete(`/music/playlists/${playlistId}/remove-track/${trackId}/`);
      console.log('✅ Track removed');
      
      if (currentPlaylist?.id === playlistId) {
        await getPlaylist(playlistId);
      }
      
      toast.success('Removed from playlist');
      return { success: true };
    } catch (error) {
      console.error('❌ Error removing track:', error);
      toast.error('Failed to remove track');
      return { success: false };
    }
  };

  // Reorder tracks in playlist
  const reorderTracks = async (playlistId, trackOrder) => {
    try {
      console.log(`🔄 Reordering tracks in playlist ${playlistId}...`);
      await api.post(`/music/playlists/${playlistId}/reorder/`, { track_order: trackOrder });
      console.log('✅ Tracks reordered');
      
      if (currentPlaylist?.id === playlistId) {
        await getPlaylist(playlistId);
      }
      
      toast.success('Playlist reordered');
      return { success: true };
    } catch (error) {
      console.error('❌ Error reordering tracks:', error);
      toast.error('Failed to reorder tracks');
      return { success: false };
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchPlaylists();
    }
  }, []);

  const value = {
    playlists,
    currentPlaylist,
    loading,
    error,
    fetchPlaylists,
    getPlaylist,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    reorderTracks,
    setCurrentPlaylist
  };

  return (
    <PlaylistContext.Provider value={value}>
      {children}
    </PlaylistContext.Provider>
  );
};