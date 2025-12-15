import { Request, Response, NextFunction } from 'express';
import { body, validationResult, ValidationChain } from 'express-validator';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
export const validateUserRegistration: ValidationChain[] = [
  body('username')
    .isLength({ min: 3, max: 20 })
    .withMessage('Username must be between 3 and 20 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
];

// User login validation
export const validateUserLogin: ValidationChain[] = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Code submission validation
export const validateCodeSubmission: ValidationChain[] = [
  body('problemId')
    .isMongoId()
    .withMessage('Invalid problem ID'),
  
  body('code')
    .isLength({ min: 1, max: 50000 })
    .withMessage('Code must be between 1 and 50,000 characters'),
  
  body('language')
    .isIn(['cpp', 'python', 'java', 'javascript'])
    .withMessage('Language must be one of: cpp, python, java, javascript')
];

// Problem creation validation
export const validateProblemCreation: ValidationChain[] = [
  body('title')
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters')
    .trim(),
  
  body('description')
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters long')
    .trim(),
  
  body('difficulty')
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be one of: easy, medium, hard'),
  
  body('timeLimit')
    .isInt({ min: 100, max: 10000 })
    .withMessage('Time limit must be between 100ms and 10 seconds'),
  
  body('memoryLimit')
    .isInt({ min: 1, max: 512 })
    .withMessage('Memory limit must be between 1MB and 512MB'),
  
  body('testCases')
    .isArray({ min: 1 })
    .withMessage('At least one test case is required'),
  
  body('testCases.*.input')
    .notEmpty()
    .withMessage('Test case input is required'),
  
  body('testCases.*.expectedOutput')
    .notEmpty()
    .withMessage('Test case expected output is required'),
  
  body('sampleInput')
    .notEmpty()
    .withMessage('Sample input is required'),
  
  body('sampleOutput')
    .notEmpty()
    .withMessage('Sample output is required'),
  
  body('constraints')
    .notEmpty()
    .withMessage('Constraints are required')
];

// Rate limiting for code submissions
export const validateSubmissionRate = (req: Request, res: Response, next: NextFunction) => {
  // This would typically integrate with Redis for rate limiting
  // For now, we'll implement a simple in-memory rate limiter
  const userId = req.user?._id;
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxSubmissions = 10; // Max 10 submissions per minute

  // In a real implementation, this would be stored in Redis
  // For demo purposes, we'll skip this validation
  next();
};
