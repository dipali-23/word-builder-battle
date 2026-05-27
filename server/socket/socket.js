import { createRoom, joinRoom, leaveRoom, rooms } from '../rooms/roomManager.js';
import { generateLetters, validateWord } from '../game/gameLogic.js';

// Serializer helper to clean room objects and map players object into a clean array
function serializeRoom(room) {
  if (!room) return null;
  return {
    code: room.code,
    gameState: room.gameState,
    letters: room.letters,
    timer: room.timer,
    players: Object.values(room.players).map((p) => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      score: p.score,
      submittedWords: p.submittedWords,
    })),
  };
}

// Find a room code associated with a specific socket ID
function getRoomBySocketId(socketId) {
  for (const code of Object.keys(rooms)) {
    if (rooms[code].players[socketId]) {
      return rooms[code];
    }
  }
  return null;
}

export function handleSocketEvents(io) {
  io.on('connection', (socket) => {
    console.log(`[Socket] Player connected: ${socket.id}`);

    // Track last submission time to enforce rate limiting (300ms)
    socket.lastSubmitTime = 0;

    // --- CREATE ROOM ---
    socket.on('create_room', (playerName, callback) => {
      console.log(`[Socket] create_room: ${playerName} (${socket.id})`);
      const result = createRoom(playerName, socket.id);
      
      if (!result.success) {
        return callback({ success: false, error: result.error });
      }

      socket.join(result.room.code);
      callback({ success: true, room: serializeRoom(result.room) });
    });

    // --- JOIN ROOM ---
    socket.on('join_room', ({ roomCode, playerName }, callback) => {
      console.log(`[Socket] join_room: ${playerName} joining ${roomCode} (${socket.id})`);
      const result = joinRoom(roomCode, playerName, socket.id);

      if (!result.success) {
        return callback({ success: false, error: result.error });
      }

      const room = result.room;
      socket.join(room.code);
      
      // Notify client joining successfully
      callback({ success: true, room: serializeRoom(room) });

      // Notify other players in the room with the updated room state
      io.to(room.code).emit('room_state', serializeRoom(room));
    });

    // --- START GAME ---
    socket.on('start_game', (callback) => {
      const room = getRoomBySocketId(socket.id);
      if (!room) {
        return callback?.({ success: false, error: 'Room not found' });
      }

      const player = room.players[socket.id];
      if (!player || !player.isHost) {
        return callback?.({ success: false, error: 'Only the host can start the game' });
      }

      // Prevent double start
      if (room.gameState !== 'LOBBY') {
        return callback?.({ success: false, error: 'Game already started' });
      }

      console.log(`[Socket] Room ${room.code} starting game!`);

      // Initialize game state on server
      room.gameState = 'PLAYING';
      room.letters = generateLetters();
      room.timer = 60;

      // Reset scores and words just in case of a retry
      Object.values(room.players).forEach((p) => {
        p.score = 0;
        p.submittedWords = [];
      });

      // Clear any existing active timer interval
      if (room.timerId) {
        clearInterval(room.timerId);
      }

      // Synchronized countdown timer (existing strictly on server)
      room.timerId = setInterval(() => {
        room.timer--;

        if (room.timer <= 0) {
          // Timer ended - transition to results page
          clearInterval(room.timerId);
          room.timerId = null;
          room.gameState = 'RESULT';
          console.log(`[Socket] Room ${room.code} game ended.`);
          io.to(room.code).emit('room_state', serializeRoom(room));
        } else {
          // Emit every second so players have a highly synchronized counter
          io.to(room.code).emit('room_state', serializeRoom(room));
        }
      }, 1000);

      // Trigger immediate transition of game state
      io.to(room.code).emit('room_state', serializeRoom(room));
      callback?.({ success: true });
    });

    // --- SUBMIT WORD ---
    socket.on('submit_word', (word, callback) => {
      // 1. Enforce rate limiting of 300ms
      const now = Date.now();
      if (now - socket.lastSubmitTime < 300) {
        return callback({ success: false, error: 'Submitting too fast! Please wait.' });
      }
      socket.lastSubmitTime = now;

      const room = getRoomBySocketId(socket.id);
      if (!room) {
        return callback({ success: false, error: 'Room not found' });
      }

      if (room.gameState !== 'PLAYING') {
        return callback({ success: false, error: 'Game is not currently active' });
      }

      const player = room.players[socket.id];
      if (!player) {
        return callback({ success: false, error: 'Player not found in room' });
      }

      // 2. Validate word against rules and dictionary
      const validation = validateWord(word, room.letters, player.submittedWords);

      if (!validation.valid) {
        return callback({ success: false, error: validation.reason });
      }

      // 3. Award points & update submitted list on success
      player.score += validation.points;
      player.submittedWords.push(validation.normalizedWord);

      console.log(`[Socket] Player ${player.name} in Room ${room.code} submitted valid word: ${validation.normalizedWord} (+${validation.points} pts)`);

      // 4. Emit updated scores instantly
      io.to(room.code).emit('room_state', serializeRoom(room));
      
      callback({ 
        success: true, 
        word: validation.normalizedWord, 
        points: validation.points 
      });
    });

    // --- PLAY AGAIN ---
    socket.on('play_again', (callback) => {
      const room = getRoomBySocketId(socket.id);
      if (!room) {
        return callback?.({ success: false, error: 'Room not found' });
      }

      const player = room.players[socket.id];
      if (!player || !player.isHost) {
        return callback?.({ success: false, error: 'Only the host can reset the game' });
      }

      console.log(`[Socket] Room ${room.code} resetting to Lobby`);

      // Reset room state
      room.gameState = 'LOBBY';
      room.letters = [];
      room.timer = 60;
      if (room.timerId) {
        clearInterval(room.timerId);
        room.timerId = null;
      }

      Object.values(room.players).forEach((p) => {
        p.score = 0;
        p.submittedWords = [];
      });

      // Synchronize back to Lobby state
      io.to(room.code).emit('room_state', serializeRoom(room));
      callback?.({ success: true });
    });

    // --- DISCONNECT ---
    socket.on('disconnect', () => {
      console.log(`[Socket] Player disconnected: ${socket.id}`);
      
      const { roomCode, roomDeleted, newHost, room } = leaveRoom(socket.id);

      if (roomCode) {
        if (roomDeleted) {
          console.log(`[Socket] Room ${roomCode} deleted. (No players remaining)`);
        } else {
          console.log(`[Socket] Player left room ${roomCode}. Broadcast updated state.`);
          if (newHost) {
            console.log(`[Socket] Host migrated to ${newHost.name}`);
          }
          io.to(roomCode).emit('room_state', serializeRoom(room));
        }
      }
    });
  });
}
