import { Router } from 'express';
import { IAMController } from '../controllers/iamController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();
const iamController = new IAMController();

// All IAM routes require admin access
router.use(authenticateToken);
router.use(requireAdmin);

// Permission routes
router.get('/permissions', iamController.getPermissions.bind(iamController));
router.post('/permissions', iamController.createPermission.bind(iamController));

// Role routes
router.get('/roles', iamController.getRoles.bind(iamController));
router.get('/roles/:roleId', iamController.getRole.bind(iamController));
router.post('/roles', iamController.createRole.bind(iamController));
router.put('/roles/:roleId', iamController.updateRole.bind(iamController));
router.delete('/roles/:roleId', iamController.deleteRole.bind(iamController));

// User role assignment routes
router.put('/users/:userId/roles', iamController.assignUserRoles.bind(iamController));
router.get('/users/:userId/permissions', iamController.getUserPermissions.bind(iamController));
router.get('/users', iamController.listUsers.bind(iamController));

export default router;

