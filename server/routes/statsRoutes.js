import { Router } from 'express';
import { getProfile, getLeaderboard, getMatches, getMatchById } from '../controllers/statsController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

// Apply JWT auth protection to stats routes
router.get('/profile', authenticateToken, getProfile);
router.get('/leaderboard', authenticateToken, getLeaderboard);
router.get('/matches', authenticateToken, getMatches);
router.get('/match/:id', authenticateToken, getMatchById);

export default router;
