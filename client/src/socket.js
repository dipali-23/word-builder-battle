import { io } from 'socket.io-client';

// Points to our local backend server
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

console.log(`[Socket] Connecting to backend at: ${BACKEND_URL}`);

// Create a single Socket.IO connection instance
export const socket = io(BACKEND_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling'], // Fallback options for robustness
});

// Logs connection events to facilitate debugging
socket.on('connect', () => {
  console.log(`[Socket] Connected to server with ID: ${socket.id}`);
});

socket.on('disconnect', (reason) => {
  console.log(`[Socket] Disconnected. Reason: ${reason}`);
});

socket.on('connect_error', (error) => {
  console.error('[Socket Connection Error]', error);
});
