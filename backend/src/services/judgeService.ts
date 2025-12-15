import { DockerRunner, CodeExecutionOptions } from '../utils/dockerRunner';
import Problem from '../models/Problem';
import Submission, { ISubmission, ITestResult } from '../models/Submission';
import User from '../models/User';

export class JudgeService {
  /**
   * Judge a code submission against test cases
   */
  async judgeSubmission(submissionId: string): Promise<ISubmission> {
    const submission = await Submission.findById(submissionId)
      .populate('problemId')
      .populate('userId');

    if (!submission) {
      throw new Error('Submission not found');
    }

    const problem = submission.problemId as any;
    const user = submission.userId as any;

    try {
      // Update submission status to running
      submission.status = 'running';
      await submission.save();

      // Prepare execution options
      const executionOptions: CodeExecutionOptions = {
        code: submission.code,
        language: submission.language,
        testCases: problem.testCases.map((tc: any) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput
        })),
        timeLimit: problem.timeLimit,
        memoryLimit: problem.memoryLimit
      };

      // Execute code in Docker container
      const testResults = await DockerRunner.executeCode(executionOptions);

      // Calculate final verdict and statistics
      const verdict = this.calculateVerdict(testResults);
      const totalExecutionTime = testResults.reduce((sum, result) => sum + result.executionTime, 0);
      const maxMemoryUsed = Math.max(...testResults.map(result => result.memoryUsed));

      // Update submission with results
      submission.status = 'completed';
      submission.verdict = verdict;
      submission.testResults = testResults;
      submission.executionTime = totalExecutionTime;
      submission.memoryUsed = maxMemoryUsed;
      submission.completedAt = new Date();
      await submission.save();

      // Update user statistics
      await this.updateUserStats(user._id, verdict === 'accepted');

      // Update problem statistics
      await this.updateProblemStats(problem._id, verdict === 'accepted');

      return submission;
    } catch (error) {
      // Handle execution errors
      submission.status = 'failed';
      submission.verdict = 'internal_error';
      submission.completedAt = new Date();
      await submission.save();

      console.error('Judge service error:', error);
      throw error;
    }
  }

  /**
   * Calculate final verdict based on test results
   */
  private calculateVerdict(testResults: ITestResult[]): 'accepted' | 'wrong_answer' | 'time_limit_exceeded' | 'memory_limit_exceeded' | 'runtime_error' | 'compilation_error' | 'internal_error' {
    if (testResults.length === 0) {
      return 'internal_error';
    }

    // Check for compilation errors
    const compilationError = testResults.find(result => result.status === 'compilation_error');
    if (compilationError) {
      return 'compilation_error';
    }

    // Check for runtime errors
    const runtimeError = testResults.find(result => result.status === 'runtime_error');
    if (runtimeError) {
      return 'runtime_error';
    }

    // Check for time limit exceeded
    const timeoutError = testResults.find(result => result.status === 'timeout');
    if (timeoutError) {
      return 'time_limit_exceeded';
    }

    // Check for memory limit exceeded
    const memoryError = testResults.find(result => result.status === 'memory_exceeded');
    if (memoryError) {
      return 'memory_limit_exceeded';
    }

    // Check if all test cases passed
    const allPassed = testResults.every(result => result.status === 'passed');
    return allPassed ? 'accepted' : 'wrong_answer';
  }

  /**
   * Update user statistics
   */
  private async updateUserStats(userId: string, isAccepted: boolean): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $inc: {
        totalSubmissions: 1,
        ...(isAccepted && { acceptedSubmissions: 1 })
      }
    });
  }

  /**
   * Update problem statistics
   */
  private async updateProblemStats(problemId: string, isAccepted: boolean): Promise<void> {
    await Problem.findByIdAndUpdate(problemId, {
      $inc: {
        totalSubmissions: 1,
        ...(isAccepted && { acceptedSubmissions: 1 })
      }
    });
  }

  /**
   * Get leaderboard data
   */
  async getLeaderboard(limit: number = 50): Promise<any[]> {
    return User.find({})
      .select('username totalSubmissions acceptedSubmissions rank')
      .sort({ acceptedSubmissions: -1, totalSubmissions: 1 })
      .limit(limit);
  }

  /**
   * Update user ranks based on accepted submissions
   */
  async updateRanks(): Promise<void> {
    const users = await User.find({})
      .sort({ acceptedSubmissions: -1, totalSubmissions: 1 });

    for (let i = 0; i < users.length; i++) {
      users[i].rank = i + 1;
      await users[i].save();
    }
  }

  /**
   * Get submission statistics for a user
   */
  async getUserStats(userId: string): Promise<any> {
    const user = await User.findById(userId).select('-password');
    const submissions = await Submission.find({ userId })
      .populate('problemId', 'title difficulty')
      .sort({ submittedAt: -1 })
      .limit(100);

    const verdictCounts = submissions.reduce((acc, submission) => {
      acc[submission.verdict] = (acc[submission.verdict] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      user,
      totalSubmissions: submissions.length,
      verdictCounts,
      recentSubmissions: submissions.slice(0, 10)
    };
  }
}