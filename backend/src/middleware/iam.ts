import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import User from '../models/User';
import Role from '../models/Role';
import Permission from '../models/Permission';

/**
 * Check if user has a specific permission
 */
export const requirePermission = (permissionName: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Legacy admin check - admins have all permissions
      if (req.user.role === 'admin') {
        return next();
      }

      // Load user with roles and permissions
      const user = await User.findById(req.user._id).populate({
        path: 'roles',
        populate: {
          path: 'permissions'
        }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      // Check if user has the required permission through any of their roles
      const hasPermission = (user.roles as any[]).some((role: any) => {
        if (!role.permissions) return false;
        return role.permissions.some((perm: any) => perm.name === permissionName);
      });

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: `Permission required: ${permissionName}`
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };
};

/**
 * Check if user has any of the specified permissions
 */
export const requireAnyPermission = (permissionNames: string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Legacy admin check
      if (req.user.role === 'admin') {
        return next();
      }

      const user = await User.findById(req.user._id).populate({
        path: 'roles',
        populate: {
          path: 'permissions'
        }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      const userPermissions = new Set<string>();
      (user.roles as any[]).forEach((role: any) => {
        if (role.permissions) {
          role.permissions.forEach((perm: any) => {
            userPermissions.add(perm.name);
          });
        }
      });

      const hasAnyPermission = permissionNames.some(perm => userPermissions.has(perm));

      if (!hasAnyPermission) {
        return res.status(403).json({
          success: false,
          message: `One of the following permissions required: ${permissionNames.join(', ')}`
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };
};

/**
 * Initialize default permissions and roles
 */
export const initializeIAM = async () => {
  try {
    // Create default permissions
    const defaultPermissions = [
      // Problems
      { name: 'problems.create', description: 'Create problems', resource: 'problems', action: 'create' },
      { name: 'problems.read', description: 'View problems', resource: 'problems', action: 'read' },
      { name: 'problems.update', description: 'Update problems', resource: 'problems', action: 'update' },
      { name: 'problems.delete', description: 'Delete problems', resource: 'problems', action: 'delete' },
      { name: 'problems.manage', description: 'Manage all problems', resource: 'problems', action: 'manage' },
      
      // Users
      { name: 'users.read', description: 'View users', resource: 'users', action: 'read' },
      { name: 'users.update', description: 'Update users', resource: 'users', action: 'update' },
      { name: 'users.delete', description: 'Delete users', resource: 'users', action: 'delete' },
      { name: 'users.manage', description: 'Manage all users', resource: 'users', action: 'manage' },
      
      // Submissions
      { name: 'submissions.read', description: 'View submissions', resource: 'submissions', action: 'read' },
      { name: 'submissions.delete', description: 'Delete submissions', resource: 'submissions', action: 'delete' },
      { name: 'submissions.manage', description: 'Manage all submissions', resource: 'submissions', action: 'manage' },
      
      // IAM
      { name: 'iam.read', description: 'View IAM settings', resource: 'iam', action: 'read' },
      { name: 'iam.manage', description: 'Manage IAM settings', resource: 'iam', action: 'manage' },
      
      // System
      { name: 'system.view', description: 'View system settings', resource: 'system', action: 'view' },
      { name: 'system.manage', description: 'Manage system settings', resource: 'system', action: 'manage' },
    ];

    for (const permData of defaultPermissions) {
      await Permission.findOneAndUpdate(
        { name: permData.name },
        permData,
        { upsert: true, new: true }
      );
    }

    // Create default roles
    const allPermissions = await Permission.find({});
    const allPermissionIds = allPermissions.map(p => p._id);

    // Admin role - all permissions
    const adminRole = await Role.findOneAndUpdate(
      { name: 'admin' },
      {
        name: 'admin',
        description: 'Full system access',
        permissions: allPermissionIds,
        isSystemRole: true
      },
      { upsert: true, new: true }
    );

    // Moderator role - manage problems and submissions
    const moderatorPerms = await Permission.find({
      $or: [
        { resource: 'problems' },
        { resource: 'submissions', action: { $in: ['read', 'delete'] } },
        { name: 'users.read' }
      ]
    });
    await Role.findOneAndUpdate(
      { name: 'moderator' },
      {
        name: 'moderator',
        description: 'Can manage problems and submissions',
        permissions: moderatorPerms.map(p => p._id),
        isSystemRole: true
      },
      { upsert: true, new: true }
    );

    // User role - basic read permissions
    const userPerms = await Permission.find({
      $or: [
        { name: 'problems.read' },
        { name: 'submissions.read' }
      ]
    });
    await Role.findOneAndUpdate(
      { name: 'user' },
      {
        name: 'user',
        description: 'Basic user permissions',
        permissions: userPerms.map(p => p._id),
        isSystemRole: true
      },
      { upsert: true, new: true }
    );

    console.log('✅ IAM system initialized');
  } catch (error) {
    console.error('❌ IAM initialization error:', error);
  }
};

