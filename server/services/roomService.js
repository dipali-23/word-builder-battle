import { GAME_STATE } from '../constants/gameConstants.js';

// Global in-memory storage of rooms
export const rooms = {};

// Helper to generate a random 4-letter room code
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Avoid duplicate room codes
  if (rooms[code]) {
    return generateRoomCode();
  }
  return code;
}

/**
 * Creates a brand new game room with the given host user
 */
export function createRoom(user, socketId) {
  const roomCode = generateRoomCode();
  
  const player = {
    userId: user.id,
    name: user.username,
    avatar: user.avatar,
    isHost: true,
    score: 0,
    submittedWords: [], // Array of { word, points }
    active: true,
    socketId: socketId
  };

  rooms[roomCode] = {
    code: roomCode,
    players: { [user.id]: player },
    gameState: GAME_STATE.LOBBY,
    letters: [],
    timer: 60,
    timerId: null,
    createdBy: user.id,
    matchId: null, // Set when game starts in database
    disconnectTimers: {}, // Tracks 45s grace period timeouts for players
    lastActive: Date.now()
  };

  return { success: true, room: rooms[roomCode], player };
}

/**
 * Adds an authenticated player to an existing room
 */
export function joinRoom(roomCode, user, socketId) {
  const code = roomCode.toUpperCase().trim();
  const room = rooms[code];

  if (!room) {
    return { success: false, error: 'Room not found' };
  }

  if (room.gameState !== GAME_STATE.LOBBY) {
    return { success: false, error: 'Game already in progress' };
  }

  // If user is already in the room, handle as reconnect/re-sync
  if (room.players[user.id]) {
    const player = room.players[user.id];
    
    // Clear any active disconnect timer
    if (room.disconnectTimers[user.id]) {
      clearTimeout(room.disconnectTimers[user.id]);
      delete room.disconnectTimers[user.id];
    }
    
    player.active = true;
    player.socketId = socketId;
    room.lastActive = Date.now();
    return { success: true, room, player, reconnected: true };
  }

  // Check username collision inside room
  const nameExists = Object.values(room.players).some(
    (p) => p.name.toLowerCase() === user.username.toLowerCase()
  );
  if (nameExists) {
    return { success: false, error: 'That username is already taken in this room' };
  }

  const player = {
    userId: user.id,
    name: user.username,
    avatar: user.avatar,
    isHost: false,
    score: 0,
    submittedWords: [],
    active: true,
    socketId: socketId
  };

  room.players[user.id] = player;
  room.lastActive = Date.now();

  return { success: true, room, player, reconnected: false };
}

/**
 * Handles temporary disconnection of a player socket.
 * Marks player inactive and starts 45s grace period before removing.
 */
export function handleDisconnect(socketId, io) {
  let affectedRoomCode = null;
  let userIdAffected = null;

  for (const code of Object.keys(rooms)) {
    const room = rooms[code];
    const player = Object.values(room.players).find(p => p.socketId === socketId);
    
    if (player) {
      affectedRoomCode = code;
      userIdAffected = player.userId;
      
      // Mark player inactive
      player.active = false;
      player.socketId = null;
      room.lastActive = Date.now();
      
      console.log(`[Room Service] Player ${player.name} disconnected. Initiating 45s grace period.`);
      
      // Start 45s grace period timer
      room.disconnectTimers[player.userId] = setTimeout(() => {
        console.log(`[Room Service] Grace period expired for user ${player.name} (${player.userId}). Removing from room.`);
        cleanupPlayerFromRoom(room, player.userId, io);
      }, 45 * 1000);
      
      break;
    }
  }

  return { roomCode: affectedRoomCode, userId: userIdAffected };
}

/**
 * Removes a player from the room permanently (grace period expired or manual leave).
 */
function cleanupPlayerFromRoom(room, userId, io) {
  const player = room.players[userId];
  if (!player) return;

  const wasHost = player.isHost;
  
  // Clear any existing disconnect timers
  if (room.disconnectTimers[userId]) {
    clearTimeout(room.disconnectTimers[userId]);
    delete room.disconnectTimers[userId];
  }

  // Remove player
  delete room.players[userId];
  room.lastActive = Date.now();

  const remainingPlayers = Object.values(room.players);

  if (remainingPlayers.length === 0) {
    // Room Cleanup
    console.log(`[Room Service] Room ${room.code} is now empty. Deleting room.`);
    if (room.timerId) {
      clearInterval(room.timerId);
    }
    delete rooms[room.code];
  } else {
    if (wasHost) {
      // Elect new host
      const firstPlayer = remainingPlayers[0];
      firstPlayer.isHost = true;
      console.log(`[Room Service] Host transferred to ${firstPlayer.name}`);
    }
    
    // Broadcast updated state to remaining socket clients
    io.to(room.code).emit('room_state', serializeRoom(room));
  }
}

/**
 * Forcefully leaves a room (e.g. manual navigation)
 */
export function leaveRoom(userId, io) {
  for (const code of Object.keys(rooms)) {
    const room = rooms[code];
    if (room.players[userId]) {
      cleanupPlayerFromRoom(room, userId, io);
      return { success: true, roomCode: code };
    }
  }
  return { success: false };
}

/**
 * Find room associated with user ID
 */
export function getRoomByUserId(userId) {
  for (const code of Object.keys(rooms)) {
    if (rooms[code].players[userId]) {
      return rooms[code];
    }
  }
  return null;
}

/**
 * Find room associated with socket ID
 */
export function getRoomBySocketId(socketId) {
  for (const code of Object.keys(rooms)) {
    const players = Object.values(rooms[code].players);
    if (players.some(p => p.socketId === socketId)) {
      return rooms[code];
    }
  }
  return null;
}

/**
 * Serializes the room object for frontend emissions
 */
export function serializeRoom(room) {
  if (!room) return null;
  return {
    code: room.code,
    gameState: room.gameState,
    letters: room.letters,
    timer: room.timer,
    createdBy: room.createdBy,
    players: Object.values(room.players).map((p) => ({
      userId: p.userId,
      name: p.name,
      avatar: p.avatar,
      isHost: p.isHost,
      score: p.score,
      submittedWords: p.submittedWords,
      active: p.active
    })),
  };
}

/**
 * Inactive Room Expiration cleanup runner
 * Purges rooms that have been completely idle/inactive for 10 minutes (600,000ms)
 */
export function cleanupInactiveRooms() {
  const now = Date.now();
  const INACTIVE_LIMIT = 10 * 60 * 1000; // 10 minutes

  for (const code of Object.keys(rooms)) {
    const room = rooms[code];
    if (now - room.lastActive > INACTIVE_LIMIT) {
      console.log(`[Room Lifecycle] Room ${code} expired due to inactivity.`);
      if (room.timerId) {
        clearInterval(room.timerId);
      }
      delete rooms[code];
    }
  }
}

// Run room cleanup check every 2 minutes
setInterval(cleanupInactiveRooms, 2 * 60 * 1000);
