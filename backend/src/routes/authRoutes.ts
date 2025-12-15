import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { 
  validateUserRegistration, 
  validateUserLogin, 
  handleValidationErrors 
} from '../middleware/validation';

const router = Router();
const authController = new AuthController();

// Public routes
router.post('/register', 
  ...validateUserRegistration, 
  handleValidationErrors, 
  authController.register
);

router.post('/login', 
  ...validateUserLogin, 
  handleValidationErrors, 
  authController.login
);

// Protected routes
router.get('/profile', 
  authenticateToken, 
  authController.getProfile
);

router.put('/profile', 
  authenticateToken, 
  authController.updateProfile
);

router.put('/change-password', 
  authenticateToken, 
  authController.changePassword
);

export default router;
