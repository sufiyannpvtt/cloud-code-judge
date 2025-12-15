import { Response } from 'express';
import Submission from '../models/Submission';
import Problem from '../models/Problem';
import { JudgeService } from '../services/judgeService';
import { AuthRequest } from '../middleware/auth';
import { DockerRunner, CodeExecutionOptions } from '../utils/dockerRunner';

export class SubmissionController {
  private judgeService = new JudgeService();

  /**
   * Submit code for a problem
   */
  async submitCode(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
        return;
      }

      const { problemId, code, language } = req.body;

      // Verify problem exists
      const problem = await Problem.findById(problemId);
      if (!problem) {
        res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
        return;
      }

      // Create submission
      const submission = new Submission({
        userId: user._id,
        problemId,
        code,
        language,
        status: 'pending'
      });

      await submission.save();

      // Start judging process asynchronously
      this.judgeService.judgeSubmission(String(submission._id))
        .catch(error => {
          console.error('Async judging error:', error);
        });

      res.status(201).json({
        success: true,
        message: 'Code submitted successfully',
        data: {
          submissionId: submission._id,
          status: submission.status,
          submittedAt: submission.submittedAt
        }
      });
    } catch (error) {
      console.error('Submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Run visible/sample tests without creating a submission
   */
  async runCode(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
        return;
      }

      const { problemId, code, language } = req.body;
      const problem = await Problem.findById(problemId);

      if (!problem) {
        res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
        return;
      }

      // Use non-hidden test cases for preview; fall back to sample input/output
      const visibleTests = problem.testCases
        .filter((tc: any) => !tc.isHidden)
        .map((tc: any) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput
        }));

      if (visibleTests.length === 0 && problem.sampleInput && problem.sampleOutput) {
        visibleTests.push({
          input: problem.sampleInput,
          expectedOutput: problem.sampleOutput
        });
      }

      if (visibleTests.length === 0) {
        res.status(400).json({
          success: false,
          message: 'No public test cases available for preview run'
        });
        return;
      }

      const executionOptions: CodeExecutionOptions = {
        code,
        language,
        testCases: visibleTests,
        timeLimit: problem.timeLimit,
        memoryLimit: problem.memoryLimit
      };

      const testResults = await DockerRunner.executeCode(executionOptions);
      const allPassed = testResults.every(result => result.status === 'passed');

      res.json({
        success: true,
        data: {
          passed: allPassed,
          testResults
        }
      });
    } catch (error) {
      console.error('Run code error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Solve a problem end-to-end: compile, run all test cases,
   * and return the full verdict immediately. Also records the
   * submission with the final status/verdict.
   */
  async solveAndSubmit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
        return;
      }

      const { problemId, code, language } = req.body;

      const problem = await Problem.findById(problemId);
      if (!problem) {
        res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
        return;
      }

      // Create submission record first for traceability/auditing
      const submission = new Submission({
        userId: user._id,
        problemId,
        code,
        language,
        status: 'pending'
      });
      await submission.save();

      // Judge synchronously so the caller gets instant feedback
      const judgedSubmission = await this.judgeService.judgeSubmission(String(submission._id));

      res.status(201).json({
        success: true,
        message: judgedSubmission.verdict === 'accepted'
          ? 'Solution accepted and submitted'
          : 'Solution evaluated',
        data: {
          submissionId: judgedSubmission._id,
          status: judgedSubmission.status,
          verdict: judgedSubmission.verdict,
          executionTime: judgedSubmission.executionTime,
          memoryUsed: judgedSubmission.memoryUsed,
          score: judgedSubmission.score,
          testResults: judgedSubmission.testResults,
          completedAt: judgedSubmission.completedAt
        }
      });
    } catch (error) {
      console.error('Solve and submit error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get submission details
   */
  async getSubmission(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      const { submissionId } = req.params;

      const submission = await Submission.findById(submissionId)
        .populate('problemId', 'title difficulty')
        .populate('userId', 'username');

      if (!submission) {
        res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
        return;
      }

      // Check if user can view this submission
      const submissionUserId = (submission.userId as any)._id ? String((submission.userId as any)._id) : String(submission.userId);
      if (user!.role !== 'admin' && submissionUserId !== String(user!._id)) {
        res.status(403).json({
          success: false,
          message: 'Access denied'
        });
        return;
      }

      res.json({
        success: true,
        data: {
          submission: {
            id: submission._id,
            code: submission.code,
            language: submission.language,
            status: submission.status,
            verdict: submission.verdict,
            executionTime: submission.executionTime,
            memoryUsed: submission.memoryUsed,
            score: submission.score,
            testResults: submission.testResults,
            submittedAt: submission.submittedAt,
            completedAt: submission.completedAt,
            problem: submission.problemId,
            user: submission.userId
          }
        }
      });
    } catch (error) {
      console.error('Get submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get user's submissions
   */
  async getUserSubmissions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      const { page = 1, limit = 20, problemId, verdict } = req.query;

      const query: any = { userId: user!._id };
      
      if (problemId) {
        query.problemId = problemId;
      }
      
      if (verdict) {
        query.verdict = verdict;
      }

      const submissions = await Submission.find(query)
        .populate('problemId', 'title difficulty')
        .sort({ submittedAt: -1 })
        .limit(Number(limit) * 1)
        .skip((Number(page) - 1) * Number(limit));

      const total = await Submission.countDocuments(query);

      res.json({
        success: true,
        data: {
          submissions,
          pagination: {
            current: Number(page),
            pages: Math.ceil(total / Number(limit)),
            total
          }
        }
      });
    } catch (error) {
      console.error('Get user submissions error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get all submissions (admin only)
   */
  async getAllSubmissions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (user!.role !== 'admin') {
        res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
        return;
      }

      const { page = 1, limit = 20, problemId, userId, verdict, status } = req.query;

      const query: any = {};
      
      if (problemId) query.problemId = problemId;
      if (userId) query.userId = userId;
      if (verdict) query.verdict = verdict;
      if (status) query.status = status;

      const submissions = await Submission.find(query)
        .populate('problemId', 'title difficulty')
        .populate('userId', 'username email')
        .sort({ submittedAt: -1 })
        .limit(Number(limit) * 1)
        .skip((Number(page) - 1) * Number(limit));

      const total = await Submission.countDocuments(query);

      res.json({
        success: true,
        data: {
          submissions,
          pagination: {
            current: Number(page),
            pages: Math.ceil(total / Number(limit)),
            total
          }
        }
      });
    } catch (error) {
      console.error('Get all submissions error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Rejudge a submission (admin only)
   */
  async rejudgeSubmission(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (user!.role !== 'admin') {
        res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
        return;
      }

      const { submissionId } = req.params;

      const submission = await Submission.findById(submissionId);
      if (!submission) {
        res.status(404).json({
          success: false,
          message: 'Submission not found'
        });
        return;
      }

      // Reset submission status
      submission.status = 'pending';
      submission.verdict = 'wrong_answer'; // Default verdict, will be updated during judging
      submission.testResults = [];
      submission.executionTime = 0;
      submission.memoryUsed = 0;
      submission.score = 0;
      submission.completedAt = undefined;
      await submission.save();

      // Start rejudging process
      this.judgeService.judgeSubmission(submissionId)
        .catch(error => {
          console.error('Rejudging error:', error);
        });

      res.json({
        success: true,
        message: 'Submission rejudging started'
      });
    } catch (error) {
      console.error('Rejudge submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}