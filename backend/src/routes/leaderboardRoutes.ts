import { Router } from 'express';
import { LeaderboardController } from '../controllers/leaderboardController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();
const leaderboardController = new LeaderboardController();

// Public routes
router.get('/', 
  leaderboardController.getLeaderboard
);

router.get('/top-performers', 
  leaderboardController.getTopPerformers
);

router.get('/recent-activity', 
  leaderboardController.getRecentActivity
);

// Protected routes
router.get('/my-stats', 
  authenticateToken, 
  leaderboardController.getUserStats
);

router.get('/my-rank', 
  authenticateToken, 
  leaderboardController.getUserRank
);

// Admin routes
router.post('/update-ranks', 
  authenticateToken, 
  requireAdmin, 
  leaderboardController.updateRanks
);

export default router;
