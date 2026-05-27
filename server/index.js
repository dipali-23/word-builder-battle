import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routers
import authRoutes from './routes/authRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

// Import socket setup handler
import { handleSocketEvents } from './socket/socketHandler.js';

// Setup Express application
const app = express();

app.use(cors({
  origin: '*', // For development, allow any client connection
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

// Bind API routes
app.use('/api/auth', authRoutes);
app.use('/api/game', statsRoutes);

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Create HTTP server
const server = createServer(app);

// Setup Socket.IO Server with permissive configurations
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Attach socket event listeners
handleSocketEvents(io);

// Start server
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 WORD BUILDER BATTLE server running on http://localhost:${PORT}`);
  console.log(`===============================================`);
});
