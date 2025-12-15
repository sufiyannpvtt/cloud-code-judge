import mongoose, { Document, Schema } from 'mongoose';

export interface ITestResult {
  testCaseId: number;
  status: 'passed' | 'failed' | 'timeout' | 'memory_exceeded' | 'runtime_error' | 'compilation_error';
  executionTime: number; // in milliseconds
  memoryUsed: number; // in MB
  output?: string;
  error?: string;
}

export interface ISubmission extends Document {
  userId: mongoose.Types.ObjectId;
  problemId: mongoose.Types.ObjectId;
  code: string;
  language: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  verdict: 'accepted' | 'wrong_answer' | 'time_limit_exceeded' | 'memory_limit_exceeded' | 'runtime_error' | 'compilation_error' | 'internal_error';
  testResults: ITestResult[];
  executionTime: number; // total execution time in milliseconds
  memoryUsed: number; // peak memory usage in MB
  score: number; // percentage of test cases passed
  submittedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TestResultSchema: Schema = new Schema({
  testCaseId: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['passed', 'failed', 'timeout', 'memory_exceeded', 'runtime_error', 'compilation_error'],
    required: true
  },
  executionTime: {
    type: Number,
    required: true,
    min: 0
  },
  memoryUsed: {
    type: Number,
    required: true,
    min: 0
  },
  output: {
    type: String
  },
  error: {
    type: String
  }
});

const SubmissionSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemId: {
    type: Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  code: {
    type: String,
    required: [true, 'Code is required'],
    maxlength: [50000, 'Code cannot exceed 50,000 characters']
  },
  language: {
    type: String,
    required: [true, 'Programming language is required'],
    enum: ['cpp', 'python', 'java', 'javascript'],
    default: 'cpp'
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending'
  },
  verdict: {
    type: String,
    enum: ['accepted', 'wrong_answer', 'time_limit_exceeded', 'memory_limit_exceeded', 'runtime_error', 'compilation_error', 'internal_error'],
    default: 'pending'
  },
  testResults: [TestResultSchema],
  executionTime: {
    type: Number,
    default: 0,
    min: 0
  },
  memoryUsed: {
    type: Number,
    default: 0,
    min: 0
  },
  score: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
SubmissionSchema.index({ userId: 1, problemId: 1 });
SubmissionSchema.index({ status: 1 });
SubmissionSchema.index({ verdict: 1 });
SubmissionSchema.index({ submittedAt: -1 });
SubmissionSchema.index({ score: -1, executionTime: 1 });

// Calculate score before saving
SubmissionSchema.pre('save', function(next) {
  const testResults = this.testResults as ITestResult[] | undefined;
  if (testResults && Array.isArray(testResults) && testResults.length > 0) {
    const passedTests = testResults.filter((result: ITestResult) => result.status === 'passed').length;
    this.score = Math.round((passedTests / testResults.length) * 100);
  }
  next();
});

export default mongoose.model<ISubmission>('Submission', SubmissionSchema);