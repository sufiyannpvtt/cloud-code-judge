import { Response } from 'express';
import Problem from '../models/Problem';
import Submission from '../models/Submission';
import { AuthRequest } from '../middleware/auth';

export class ProblemController {
  /**
   * Get all problems with pagination and filtering
   */
  async getProblems(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { 
        page = '1', 
        limit = '20', 
        difficulty, 
        tags, 
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query as {
        page?: string;
        limit?: string;
        difficulty?: string;
        tags?: string | string[];
        search?: string;
        sortBy?: string;
        sortOrder?: string;
      };

      const query: any = { isActive: true };

      // Filter by difficulty
      if (difficulty) {
        query.difficulty = difficulty;
      }

      // Filter by tags
      if (tags) {
        const tagArray = Array.isArray(tags) ? tags : [tags];
        query.tags = { $in: tagArray };
      }

      // Search in title and description
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      // Sort options
      const sortOptions: any = {};
      sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

      const problems = await Problem.find(query)
        .populate('createdBy', 'username')
        .select('-testCases') // Exclude test cases from list view
        .sort(sortOptions)
        .limit(parseInt(limit, 10))
        .skip((parseInt(page, 10) - 1) * parseInt(limit, 10))
        .lean();

      const total = await Problem.countDocuments(query);

      // Enrich with user progress if logged in
      let userStatusMap: Record<string, 'not_started' | 'in_progress' | 'completed'> = {};
      if (req.user && problems.length) {
        const problemIds = problems.map((p: any) => p._id);
        const userProgress = await Submission.aggregate([
          { $match: { userId: req.user._id, problemId: { $in: problemIds } } },
          { 
            $group: { 
              _id: '$problemId',
              hasAccepted: { $max: { $cond: [{ $eq: ['$verdict', 'accepted'] }, 1, 0] } },
              total: { $sum: 1 }
            } 
          }
        ]);

        userProgress.forEach((item: any) => {
          const status = item.hasAccepted > 0 ? 'completed' : item.total > 0 ? 'in_progress' : 'not_started';
          userStatusMap[item._id.toString()] = status;
        });
      }

      res.json({
        success: true,
        data: {
          problems: problems.map((p: any) => ({
            ...p,
            acceptanceRate: p.totalSubmissions > 0 
              ? Math.round((p.acceptedSubmissions / p.totalSubmissions) * 100)
              : 0,
            userStatus: userStatusMap[p._id.toString()] || 'not_started'
          })),
          pagination: {
            current: parseInt(page, 10),
            pages: Math.ceil(total / parseInt(limit, 10)),
            total
          }
        }
      });
    } catch (error) {
      console.error('Get problems error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get a single problem by ID
   */
  async getProblem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { problemId } = req.params;

      const problem = await Problem.findById(problemId)
        .populate('createdBy', 'username')
        .select('-testCases'); // Exclude test cases for security

      if (!problem) {
        res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
        return;
      }

      res.json({
        success: true,
        data: { problem }
      });
    } catch (error) {
      console.error('Get problem error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Create a new problem (admin only)
   */
  async createProblem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || user.role !== 'admin') {
        res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
        return;
      }

      const problemData = {
        ...req.body,
        createdBy: user._id
      };

      const problem = new Problem(problemData);
      await problem.save();

      res.status(201).json({
        success: true,
        message: 'Problem created successfully',
        data: { problem }
      });
    } catch (error) {
      console.error('Create problem error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Update a problem (admin only)
   */
  async updateProblem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || user.role !== 'admin') {
        res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
        return;
      }

      const { problemId } = req.params;

      const problem = await Problem.findByIdAndUpdate(
        problemId,
        req.body,
        { new: true, runValidators: true }
      );

      if (!problem) {
        res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Problem updated successfully',
        data: { problem }
      });
    } catch (error) {
      console.error('Update problem error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Delete a problem (admin only)
   */
  async deleteProblem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || user.role !== 'admin') {
        res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
        return;
      }

      const { problemId } = req.params;

      const problem = await Problem.findByIdAndUpdate(
        problemId,
        { isActive: false },
        { new: true }
      );

      if (!problem) {
        res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Problem deleted successfully'
      });
    } catch (error) {
      console.error('Delete problem error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get problem statistics
   */
  async getProblemStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { problemId } = req.params;

      const problem = await Problem.findById(problemId)
        .select('title totalSubmissions acceptedSubmissions');

      if (!problem) {
        res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
        return;
      }

      const acceptanceRate = problem.totalSubmissions > 0 
        ? Math.round((problem.acceptedSubmissions / problem.totalSubmissions) * 100)
        : 0;

      res.json({
        success: true,
        data: {
          problem: {
            id: problem._id,
            title: problem.title,
            totalSubmissions: problem.totalSubmissions,
            acceptedSubmissions: problem.acceptedSubmissions,
            acceptanceRate
          }
        }
      });
    } catch (error) {
      console.error('Get problem stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get available tags
   */
  async getTags(req: AuthRequest, res: Response): Promise<void> {
    try {
      const tags = await Problem.distinct('tags', { isActive: true });
      
      res.json({
        success: true,
        data: { tags }
      });
    } catch (error) {
      console.error('Get tags error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get logged-in user's progress across problems
   */
  async getUserProgress(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
        return;
      }

      const totalProblems = await Problem.countDocuments({ isActive: true });

      // Aggregate submissions to compute status per problem
      const progress = await Submission.aggregate([
        { $match: { userId: user._id } },
        {
          $group: {
            _id: '$problemId',
            hasAccepted: { $max: { $cond: [{ $eq: ['$verdict', 'accepted'] }, 1, 0] } },
            total: { $sum: 1 },
            lastSubmissionAt: { $max: '$submittedAt' }
          }
        }
      ]);

      const problemIds = progress.map(p => p._id);
      const problems = await Problem.find({ _id: { $in: problemIds } })
        .select('title difficulty totalSubmissions acceptedSubmissions')
        .lean();

      const problemMap = new Map(problems.map(p => [p._id.toString(), p]));
      const progressList = progress.map(item => {
        const pid = item._id.toString();
        const problem = problemMap.get(pid);
        const status: 'completed' | 'in_progress' = item.hasAccepted > 0 ? 'completed' : 'in_progress';
        const acceptanceRate = problem && problem.totalSubmissions > 0
          ? Math.round((problem.acceptedSubmissions / problem.totalSubmissions) * 100)
          : 0;

        return {
          problemId: pid,
          title: problem?.title,
          difficulty: problem?.difficulty,
          status,
          lastSubmissionAt: item.lastSubmissionAt,
          acceptanceRate
        };
      });

      const completedCount = progressList.filter(p => p.status === 'completed').length;
      const inProgressCount = progressList.filter(p => p.status === 'in_progress').length;
      const notStartedCount = Math.max(totalProblems - (completedCount + inProgressCount), 0);

      res.json({
        success: true,
        data: {
          summary: {
            totalProblems,
            completed: completedCount,
            inProgress: inProgressCount,
            notStarted: notStartedCount
          },
          problems: progressList
        }
      });
    } catch (error) {
      console.error('Get user progress error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}
