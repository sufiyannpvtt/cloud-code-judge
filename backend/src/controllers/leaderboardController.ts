import { Response } from 'express';
import User from '../models/User';
import { JudgeService } from '../services/judgeService';
import { AuthRequest } from '../middleware/auth';

export class LeaderboardController {
  private judgeService = new JudgeService();

  /**
   * Get global leaderboard
   */
  async getLeaderboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { page = 1, limit = 50 } = req.query;

      const users = await User.find({})
        .select('username totalSubmissions acceptedSubmissions rank createdAt')
        .sort({ acceptedSubmissions: -1, totalSubmissions: 1 })
        .limit(Number(limit) * 1)
        .skip((Number(page) - 1) * Number(limit));

      const total = await User.countDocuments({});

      // Calculate additional statistics
      const leaderboard = users.map((user, index) => ({
        rank: (Number(page) - 1) * Number(limit) + index + 1,
        username: user.username,
        totalSubmissions: user.totalSubmissions,
        acceptedSubmissions: user.acceptedSubmissions,
        acceptanceRate: user.totalSubmissions > 0 
          ? Math.round((user.acceptedSubmissions / user.totalSubmissions) * 100)
          : 0,
        joinedAt: user.createdAt
      }));

      res.json({
        success: true,
        data: {
          leaderboard,
          pagination: {
            current: Number(page),
            pages: Math.ceil(total / Number(limit)),
            total
          }
        }
      });
    } catch (error) {
      console.error('Get leaderboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
        return;
      }

      const stats = await this.judgeService.getUserStats(String(user._id));

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Get user stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get user's rank
   */
  async getUserRank(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
        return;
      }

      const userRank = await User.countDocuments({
        $or: [
          { acceptedSubmissions: { $gt: user.acceptedSubmissions } },
          {
            acceptedSubmissions: user.acceptedSubmissions,
            totalSubmissions: { $lt: user.totalSubmissions }
          }
        ]
      });

      const rank = userRank + 1;

      res.json({
        success: true,
        data: {
          rank,
          totalUsers: await User.countDocuments({}),
          user: {
            username: user.username,
            totalSubmissions: user.totalSubmissions,
            acceptedSubmissions: user.acceptedSubmissions,
            acceptanceRate: user.totalSubmissions > 0 
              ? Math.round((user.acceptedSubmissions / user.totalSubmissions) * 100)
              : 0
          }
        }
      });
    } catch (error) {
      console.error('Get user rank error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Update all user ranks (admin only)
   */
  async updateRanks(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || user.role !== 'admin') {
        res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
        return;
      }

      await this.judgeService.updateRanks();

      res.json({
        success: true,
        message: 'User ranks updated successfully'
      });
    } catch (error) {
      console.error('Update ranks error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get top performers
   */
  async getTopPerformers(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { limit = 10 } = req.query;

      const topPerformers = await User.find({})
        .select('username acceptedSubmissions totalSubmissions')
        .sort({ acceptedSubmissions: -1, totalSubmissions: 1 })
        .limit(Number(limit));

      const performers = topPerformers.map((user, index) => ({
        rank: index + 1,
        username: user.username,
        acceptedSubmissions: user.acceptedSubmissions,
        totalSubmissions: user.totalSubmissions,
        acceptanceRate: user.totalSubmissions > 0 
          ? Math.round((user.acceptedSubmissions / user.totalSubmissions) * 100)
          : 0
      }));

      res.json({
        success: true,
        data: { performers }
      });
    } catch (error) {
      console.error('Get top performers error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get recent activity
   */
  async getRecentActivity(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { limit = 20 } = req.query;

      // This would typically come from a separate activity log
      // For now, we'll return a placeholder
      const recentActivity = [
        {
          type: 'submission',
          username: 'user1',
          problemTitle: 'Two Sum',
          verdict: 'accepted',
          timestamp: new Date()
        },
        {
          type: 'registration',
          username: 'newuser',
          timestamp: new Date()
        }
      ];

      res.json({
        success: true,
        data: { 
          activity: recentActivity.slice(0, Number(limit))
        }
      });
    } catch (error) {
      console.error('Get recent activity error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}
