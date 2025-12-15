import { Router } from 'express';
import { SubmissionController } from '../controllers/submissionController';
import { authenticateToken, requireAdmin } from '../middleware/auth';
import { requirePermission } from '../middleware/iam';
import { 
  validateCodeSubmission, 
  validateSubmissionRate,
  handleValidationErrors 
} from '../middleware/validation';

const router = Router();
const submissionController = new SubmissionController();

// Protected routes
router.post('/', 
  authenticateToken, 
  ...validateCodeSubmission, 
  validateSubmissionRate,
  handleValidationErrors, 
  submissionController.submitCode
);

// Run public/sample tests before submit
router.post('/run',
  authenticateToken,
  ...validateCodeSubmission,
  handleValidationErrors,
  submissionController.runCode
);

// Full solve against all problem test cases with immediate verdict
router.post('/solve',
  authenticateToken,
  ...validateCodeSubmission,
  validateSubmissionRate,
  handleValidationErrors,
  submissionController.solveAndSubmit
);

router.get('/my-submissions', 
  authenticateToken, 
  submissionController.getUserSubmissions
);

// Admin routes - using IAM permissions (must come before parameterized routes)
router.get('/', 
  authenticateToken, 
  requirePermission('submissions.manage'), 
  submissionController.getAllSubmissions
);

router.get('/:submissionId', 
  authenticateToken, 
  submissionController.getSubmission
);

router.post('/:submissionId/rejudge', 
  authenticateToken, 
  requirePermission('submissions.manage'), 
  submissionController.rejudgeSubmission
);

export default router;