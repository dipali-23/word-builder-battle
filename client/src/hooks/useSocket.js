import { useState, useEffect, useCallback } from 'react';
import { socket } from '../socket';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export function useSocket() {
  const [roomState, setRoomState] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const { isAuthenticated, refreshUserData } = useAuth();
  const navigate = useNavigate();

  // Handle local state mapping of room_state events
  const handleRoomState = useCallback((newRoomState) => {
    console.log('[Socket Hook] Received room_state:', newRoomState);
    setRoomState(newRoomState);
    
    if (newRoomState) {
      localStorage.setItem('wbb_active_room_code', newRoomState.code);
      
      // Auto route players based on game state
      const currentPath = window.location.pathname;
      if (newRoomState.gameState === 'LOBBY' && !currentPath.includes('/lobby')) {
        navigate(`/lobby/${newRoomState.code}`);
      } else if (newRoomState.gameState === 'PLAYING' && !currentPath.includes('/game')) {
        navigate(`/game/${newRoomState.code}`);
      } else if (newRoomState.gameState === 'RESULT' && !currentPath.includes('/result')) {
        navigate(`/result/${newRoomState.code}`);
        // Refresh stats on match end
        if (isAuthenticated && refreshUserData) {
          refreshUserData();
        }
      }
    } else {
      localStorage.removeItem('wbb_active_room_code');
      navigate('/');
      // Refresh stats when returning home
      if (isAuthenticated && refreshUserData) {
        refreshUserData();
      }
    }
  }, [navigate, isAuthenticated, refreshUserData]);

  // Attempt automatic session recovery on socket reconnection
  const attemptSessionRecovery = useCallback(() => {
    const activeRoomCode = localStorage.getItem('wbb_active_room_code');
    
    // Break loop: if we already have matching roomState, do not emit join_room again
    if (roomState && roomState.code === activeRoomCode) {
      return;
    }

    if (activeRoomCode && isAuthenticated) {
      console.log(`[Socket Hook] Attempting session recovery for room: ${activeRoomCode}`);
      socket.emit('join_room', { roomCode: activeRoomCode }, (res) => {
        if (!res.success) {
          console.warn(`[Socket Hook] Recovery failed: ${res.error}`);
          localStorage.removeItem('wbb_active_room_code');
          setRoomState(null);
          navigate('/');
        } else {
          console.log('[Socket Hook] Session successfully recovered!');
          setRoomState(res.room);
        }
      });
    }
  }, [roomState, isAuthenticated, navigate]);

  useEffect(() => {
    // Register socket listeners
    socket.on('room_state', handleRoomState);
    
    // Recovery trigger on connect
    socket.on('connect', attemptSessionRecovery);

    // Initial check on mount
    if (socket.connected) {
      attemptSessionRecovery();
    }

    return () => {
      socket.off('room_state', handleRoomState);
      socket.off('connect', attemptSessionRecovery);
    };
  }, [handleRoomState, attemptSessionRecovery]);

  const createRoom = useCallback(() => {
    setErrorMsg('');
    socket.emit('create_room', null, (res) => {
      if (res.success) {
        setRoomState(res.room);
        localStorage.setItem('wbb_active_room_code', res.room.code);
        navigate(`/lobby/${res.room.code}`);
      } else {
        setErrorMsg(res.error || 'Failed to create room.');
      }
    });
  }, [navigate]);

  const joinRoom = useCallback((roomCode) => {
    setErrorMsg('');
    const code = roomCode?.toUpperCase().trim();
    if (!code) {
      setErrorMsg('Please enter a room code');
      return;
    }

    socket.emit('join_room', { roomCode: code }, (res) => {
      if (res.success) {
        setRoomState(res.room);
        localStorage.setItem('wbb_active_room_code', res.room.code);
        navigate(`/lobby/${res.room.code}`);
      } else {
        setErrorMsg(res.error || 'Failed to join room.');
      }
    });
  }, [navigate]);

  const startGame = useCallback((callback) => {
    setErrorMsg('');
    socket.emit('start_game', (res) => {
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to start game.');
      }
      callback?.(res);
    });
  }, []);

  const submitWord = useCallback((word, callback) => {
    socket.emit('submit_word', word, (res) => {
      callback?.(res);
    });
  }, []);

  const playAgain = useCallback((callback) => {
    setErrorMsg('');
    socket.emit('play_again', (res) => {
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to restart room.');
      }
      callback?.(res);
    });
  }, []);

  const leaveActiveRoom = useCallback((callback) => {
    setErrorMsg('');
    socket.emit('leave_room', (res) => {
      if (res.success) {
        setRoomState(null);
        localStorage.removeItem('wbb_active_room_code');
        navigate('/');
      }
      callback?.(res);
    });
  }, [navigate]);

  return {
    roomState,
    errorMsg,
    setErrorMsg,
    createRoom,
    joinRoom,
    startGame,
    submitWord,
    playAgain,
    leaveRoom: leaveActiveRoom
  };
}
