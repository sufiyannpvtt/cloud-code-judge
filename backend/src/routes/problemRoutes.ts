import { Router } from 'express';
import { ProblemController } from '../controllers/problemController';
import { authenticateToken, requireAdmin, optionalAuth } from '../middleware/auth';
import { requirePermission } from '../middleware/iam';
import { 
  validateProblemCreation, 
  handleValidationErrors 
} from '../middleware/validation';

const router = Router();
const problemController = new ProblemController();

// Public routes
router.get('/', 
  optionalAuth, 
  problemController.getProblems
);

router.get('/tags', 
  problemController.getTags
);

// Authenticated user progress
router.get('/my/progress',
  authenticateToken,
  problemController.getUserProgress
);

router.get('/:problemId', 
  optionalAuth, 
  problemController.getProblem
);

router.get('/:problemId/stats', 
  problemController.getProblemStats
);

// Admin routes - using IAM permissions
router.post('/', 
  authenticateToken, 
  requirePermission('problems.create'), 
  ...validateProblemCreation, 
  handleValidationErrors, 
  problemController.createProblem
);

router.put('/:problemId', 
  authenticateToken, 
  requirePermission('problems.update'),
  problemController.updateProblem
);

router.delete('/:problemId', 
  authenticateToken, 
  requirePermission('problems.delete'),
  problemController.deleteProblem
);

export default router;
