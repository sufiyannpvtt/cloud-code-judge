import mongoose, { Document, Schema } from 'mongoose';

export interface ITestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface IProblem extends Document {
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // in milliseconds
  memoryLimit: number; // in MB
  testCases: ITestCase[];
  sampleInput: string;
  sampleOutput: string;
  constraints: string;
  tags: string[];
  createdBy: mongoose.Types.ObjectId;
  isActive: boolean;
  totalSubmissions: number;
  acceptedSubmissions: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestCaseSchema: Schema = new Schema({
  input: {
    type: String,
    required: true
  },
  expectedOutput: {
    type: String,
    required: true
  },
  isHidden: {
    type: Boolean,
    default: true
  }
});

const ProblemSchema: Schema = new Schema({
  title: {
    type: String,
    required: [true, 'Problem title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Problem description is required'],
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: [true, 'Difficulty level is required']
  },
  timeLimit: {
    type: Number,
    required: [true, 'Time limit is required'],
    min: [100, 'Time limit must be at least 100ms'],
    max: [10000, 'Time limit cannot exceed 10 seconds']
  },
  memoryLimit: {
    type: Number,
    required: [true, 'Memory limit is required'],
    min: [1, 'Memory limit must be at least 1MB'],
    max: [512, 'Memory limit cannot exceed 512MB']
  },
  testCases: [TestCaseSchema],
  sampleInput: {
    type: String,
    required: [true, 'Sample input is required']
  },
  sampleOutput: {
    type: String,
    required: [true, 'Sample output is required']
  },
  constraints: {
    type: String,
    required: [true, 'Constraints are required']
  },
  tags: [{
    type: String,
    trim: true
  }],
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  totalSubmissions: {
    type: Number,
    default: 0
  },
  acceptedSubmissions: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better query performance
ProblemSchema.index({ difficulty: 1, isActive: 1 });
ProblemSchema.index({ tags: 1 });
ProblemSchema.index({ createdBy: 1 });

export default mongoose.model<IProblem>('Problem', ProblemSchema);
