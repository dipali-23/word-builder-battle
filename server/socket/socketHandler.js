import jwt from 'jsonwebtoken';
import { 
  createRoom, 
  joinRoom, 
  handleDisconnect, 
  leaveRoom, 
  getRoomByUserId, 
  getRoomBySocketId, 
  serializeRoom, 
  rooms 
} from '../services/roomService.js';
import { generateLetters, validateWord } from '../services/validatorService.js';
import { initializeMatch, persistMatchResult } from '../services/gameService.js';
import { GAME_STATE } from '../constants/gameConstants.js';

const JWT_SECRET = process.env.JWT_SECRET || 'local-development-secret-key-12345';

export function handleSocketEvents(io) {
  
  // 1. Socket.IO Authentication Middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      socket.user = null; // Unauthenticated connection allowed
      return next();
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.user = decoded; // { id, username, email }
      next();
    } catch (err) {
      console.warn(`[Socket Auth Warning] Invalid token from connection handshake: ${err.message}`);
      socket.user = null; // Mark unauthenticated
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id} (User: ${socket.user?.username || 'Guest'})`);

    // Track last submission time to enforce rate limiting (300ms)
    socket.lastSubmitTime = 0;

    // 2. Automated Reconnection & Session Restoration
    if (socket.user) {
      const userId = socket.user.id;
      const room = getRoomByUserId(userId);

      if (room) {
        const player = room.players[userId];
        
        // Re-establish player connection parameters
        player.active = true;
        player.socketId = socket.id;

        // Clear disconnect grace timeout
        if (room.disconnectTimers[userId]) {
          clearTimeout(room.disconnectTimers[userId]);
          delete room.disconnectTimers[userId];
          console.log(`[Socket Reconnect] Restored user session for ${player.name} in Room ${room.code}`);
        }

        socket.join(room.code);
        
        // Emit latest room state directly to reconnected client
        socket.emit('room_state', serializeRoom(room));
        
        // Broadcast user's reconnection status to other players
        socket.to(room.code).emit('room_state', serializeRoom(room));
      }
    }

    // Auth validation gate helper
    const requireAuth = (callback) => {
      if (!socket.user) {
        callback?.({ success: false, error: 'Unauthorized. Please log in first.' });
        return false;
      }
      return true;
    };

    // --- CREATE ROOM ---
    socket.on('create_room', (_, callback) => {
      if (!requireAuth(callback)) return;

      console.log(`[Socket] create_room: ${socket.user.username} (${socket.id})`);
      const result = createRoom(socket.user, socket.id);
      
      if (!result.success) {
        return callback({ success: false, error: result.error });
      }

      socket.join(result.room.code);
      callback({ success: true, room: serializeRoom(result.room) });
    });

    // --- JOIN ROOM ---
    socket.on('join_room', ({ roomCode }, callback) => {
      if (!requireAuth(callback)) return;

      const code = roomCode?.toUpperCase().trim();
      console.log(`[Socket] join_room: ${socket.user.username} joining ${code} (${socket.id})`);
      
      const result = joinRoom(code, socket.user, socket.id);
      if (!result.success) {
        return callback({ success: false, error: result.error });
      }

      const room = result.room;
      socket.join(room.code);
      
      // Notify client joining successfully
      callback({ success: true, room: serializeRoom(room) });

      // Notify other players in the room
      io.to(room.code).emit('room_state', serializeRoom(room));
    });

    // --- START GAME ---
    socket.on('start_game', async (callback) => {
      if (!requireAuth(callback)) return;

      const room = getRoomBySocketId(socket.id);
      if (!room) {
        return callback?.({ success: false, error: 'Room not found' });
      }

      const player = room.players[socket.user.id];
      if (!player || !player.isHost) {
        return callback?.({ success: false, error: 'Only the host can start the game' });
      }

      // Prevent double start
      if (room.gameState !== GAME_STATE.LOBBY) {
        return callback?.({ success: false, error: 'Game already started' });
      }

      console.log(`[Socket] Room ${room.code} starting match!`);

      // Initialize game state on server
      room.gameState = GAME_STATE.PLAYING;
      room.letters = generateLetters();
      room.timer = 60;
      room.lastActive = Date.now();

      // Reset scores and words just in case of a retry
      Object.values(room.players).forEach((p) => {
        p.score = 0;
        p.submittedWords = [];
      });

      // Clear any existing active timer interval
      if (room.timerId) {
        clearInterval(room.timerId);
      }

      // Initialize match record in PostgreSQL
      await initializeMatch(room);

      // Synchronized countdown timer (existing strictly on server)
      room.timerId = setInterval(async () => {
        room.timer--;
        room.lastActive = Date.now();

        if (room.timer <= 0) {
          // Timer ended - transition to results page
          clearInterval(room.timerId);
          room.timerId = null;
          room.gameState = GAME_STATE.RESULT;
          
          console.log(`[Socket] Room ${room.code} game ended. Persisting results in database.`);
          
          // Save results to PostgreSQL database
          await persistMatchResult(room);
          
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
      if (!requireAuth(callback)) return;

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

      if (room.gameState !== GAME_STATE.PLAYING) {
        return callback({ success: false, error: 'Game is not currently active' });
      }

      const player = room.players[socket.user.id];
      if (!player) {
        return callback({ success: false, error: 'Player not found in room' });
      }

      // 2. Validate word against rules and dictionary
      const validation = validateWord(word, room.letters, player.submittedWords);
      if (!validation.valid) {
        return callback({ success: false, error: validation.reason });
      }

      // 3. Award points & update submitted list on success
      const submissionEntry = { 
        word: validation.normalizedWord, 
        points: validation.points 
      };
      
      player.score += validation.points;
      player.submittedWords.push(submissionEntry);
      room.lastActive = Date.now();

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
      if (!requireAuth(callback)) return;

      const room = getRoomBySocketId(socket.id);
      if (!room) {
        return callback?.({ success: false, error: 'Room not found' });
      }

      const player = room.players[socket.user.id];
      if (!player || !player.isHost) {
        return callback?.({ success: false, error: 'Only the host can reset the game' });
      }

      console.log(`[Socket] Room ${room.code} resetting to Lobby`);

      // Reset room state
      room.gameState = GAME_STATE.LOBBY;
      room.letters = [];
      room.timer = 60;
      room.matchId = null;
      room.lastActive = Date.now();
      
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

    // --- LEAVE ROOM (MANUAL) ---
    socket.on('leave_room', (callback) => {
      if (!requireAuth(callback)) return;

      const { success, roomCode } = leaveRoom(socket.user.id, io);
      if (success && roomCode) {
        socket.leave(roomCode);
      }
      callback?.({ success });
    });

    // --- DISCONNECT ---
    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnect event from: ${socket.id}`);
      
      // Call disconnect service helper to initiate 45s grace period
      const { roomCode, userId } = handleDisconnect(socket.id, io);
      if (roomCode && userId) {
        const room = rooms[roomCode];
        if (room) {
          // Notify other clients about player's disconnected state
          io.to(roomCode).emit('room_state', serializeRoom(room));
        }
      }
    });

  });
}
