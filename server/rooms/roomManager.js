/**
 * Room Manager
 * Handles in-memory storage, creation, joining, and disconnection cleanup of rooms.
 */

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

// Helper to validate player display name
export function validatePlayerName(name) {
  if (!name) return { isValid: false, error: 'Name is required' };
  const trimmed = name.trim();
  if (trimmed.length === 0) return { isValid: false, error: 'Name cannot be empty spaces' };
  if (trimmed.length > 15) return { isValid: false, error: 'Name must be 15 characters or less' };
  return { isValid: true, trimmedName: trimmed };
}

/**
 * Creates a brand new game room with the given host player
 */
export function createRoom(playerName, socketId) {
  const nameValidation = validatePlayerName(playerName);
  if (!nameValidation.isValid) {
    return { success: false, error: nameValidation.error };
  }

  const roomCode = generateRoomCode();
  const player = {
    id: socketId,
    name: nameValidation.trimmedName,
    isHost: true,
    score: 0,
    submittedWords: [], // Sent as array to clients
  };

  rooms[roomCode] = {
    code: roomCode,
    players: { [socketId]: player },
    gameState: 'LOBBY', // LOBBY, PLAYING, RESULT
    letters: [],
    timer: 60,
    timerId: null,
  };

  return { success: true, room: rooms[roomCode], player };
}

/**
 * Adds a player to an existing room
 */
export function joinRoom(roomCode, playerName, socketId) {
  const code = roomCode.toUpperCase().trim();
  const room = rooms[code];

  if (!room) {
    return { success: false, error: 'Room not found' };
  }

  if (room.gameState !== 'LOBBY') {
    return { success: false, error: 'Game already in progress' };
  }

  const nameValidation = validatePlayerName(playerName);
  if (!nameValidation.isValid) {
    return { success: false, error: nameValidation.error };
  }

  // Prevent duplicate names in the same room
  const nameExists = Object.values(room.players).some(
    (p) => p.name.toLowerCase() === nameValidation.trimmedName.toLowerCase()
  );
  if (nameExists) {
    return { success: false, error: 'That name is already taken in this room' };
  }

  const player = {
    id: socketId,
    name: nameValidation.trimmedName,
    isHost: false,
    score: 0,
    submittedWords: [],
  };

  room.players[socketId] = player;

  return { success: true, room, player };
}

/**
 * Removes a player from their room. Handles host migration and room cleanup.
 */
export function leaveRoom(socketId) {
  let affectedRoomCode = null;
  let wasHost = false;
  let roomDeleted = false;
  let newHost = null;

  for (const code of Object.keys(rooms)) {
    const room = rooms[code];
    if (room.players[socketId]) {
      affectedRoomCode = code;
      const leavingPlayer = room.players[socketId];
      wasHost = leavingPlayer.isHost;

      // Remove player
      delete room.players[socketId];

      const remainingPlayerIds = Object.keys(room.players);

      if (remainingPlayerIds.length === 0) {
        // Room Cleanup: No players left, clear timer and delete room to prevent leaks
        if (room.timerId) {
          clearInterval(room.timerId);
        }
        delete rooms[code];
        roomDeleted = true;
      } else if (wasHost) {
        // Host Transfer: Elect new host
        const newHostId = remainingPlayerIds[0];
        room.players[newHostId].isHost = true;
        newHost = room.players[newHostId];
      }
      break;
    }
  }

  return {
    roomCode: affectedRoomCode,
    roomDeleted,
    newHost,
    room: affectedRoomCode && rooms[affectedRoomCode] ? rooms[affectedRoomCode] : null,
  };
}
