import { Request, Response } from 'express';
import Permission from '../models/Permission';
import Role from '../models/Role';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

export class IAMController {
  /**
   * Get all permissions
   */
  async getPermissions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const permissions = await Permission.find({}).sort({ resource: 1, action: 1 });
      
      res.json({
        success: true,
        data: {
          permissions
        }
      });
    } catch (error) {
      console.error('Get permissions error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Create a new permission
   */
  async createPermission(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, description, resource, action } = req.body;

      if (!name || !description || !resource || !action) {
        res.status(400).json({
          success: false,
          message: 'All fields are required'
        });
        return;
      }

      const permission = new Permission({
        name: name.toLowerCase(),
        description,
        resource,
        action
      });

      await permission.save();

      res.status(201).json({
        success: true,
        message: 'Permission created successfully',
        data: { permission }
      });
    } catch (error: any) {
      if (error.code === 11000) {
        res.status(400).json({
          success: false,
          message: 'Permission with this name already exists'
        });
        return;
      }
      console.error('Create permission error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get all roles
   */
  async getRoles(req: AuthRequest, res: Response): Promise<void> {
    try {
      const roles = await Role.find({}).populate('permissions').sort({ name: 1 });
      
      res.json({
        success: true,
        data: {
          roles
        }
      });
    } catch (error) {
      console.error('Get roles error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get role by ID
   */
  async getRole(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const role = await Role.findById(roleId).populate('permissions');

      if (!role) {
        res.status(404).json({
          success: false,
          message: 'Role not found'
        });
        return;
      }

      res.json({
        success: true,
        data: { role }
      });
    } catch (error) {
      console.error('Get role error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Create a new role
   */
  async createRole(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, description, permissions } = req.body;

      if (!name || !description) {
        res.status(400).json({
          success: false,
          message: 'Name and description are required'
        });
        return;
      }

      const role = new Role({
        name: name.toLowerCase(),
        description,
        permissions: permissions || [],
        isSystemRole: false
      });

      await role.save();
      await role.populate('permissions');

      res.status(201).json({
        success: true,
        message: 'Role created successfully',
        data: { role }
      });
    } catch (error: any) {
      if (error.code === 11000) {
        res.status(400).json({
          success: false,
          message: 'Role with this name already exists'
        });
        return;
      }
      console.error('Create role error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Update a role
   */
  async updateRole(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const { name, description, permissions } = req.body;

      const role = await Role.findById(roleId);

      if (!role) {
        res.status(404).json({
          success: false,
          message: 'Role not found'
        });
        return;
      }

      if (role.isSystemRole && name && name.toLowerCase() !== role.name) {
        res.status(400).json({
          success: false,
          message: 'Cannot rename system roles'
        });
        return;
      }

      if (name) role.name = name.toLowerCase();
      if (description) role.description = description;
      if (permissions !== undefined) role.permissions = permissions;

      await role.save();
      await role.populate('permissions');

      res.json({
        success: true,
        message: 'Role updated successfully',
        data: { role }
      });
    } catch (error: any) {
      if (error.code === 11000) {
        res.status(400).json({
          success: false,
          message: 'Role with this name already exists'
        });
        return;
      }
      console.error('Update role error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Delete a role
   */
  async deleteRole(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const role = await Role.findById(roleId);

      if (!role) {
        res.status(404).json({
          success: false,
          message: 'Role not found'
        });
        return;
      }

      if (role.isSystemRole) {
        res.status(400).json({
          success: false,
          message: 'Cannot delete system roles'
        });
        return;
      }

      // Check if any users have this role
      const usersWithRole = await User.countDocuments({ roles: roleId });
      if (usersWithRole > 0) {
        res.status(400).json({
          success: false,
          message: `Cannot delete role. ${usersWithRole} user(s) are assigned this role.`
        });
        return;
      }

      await Role.findByIdAndDelete(roleId);

      res.json({
        success: true,
        message: 'Role deleted successfully'
      });
    } catch (error) {
      console.error('Delete role error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Assign roles to a user
   */
  async assignUserRoles(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { roleIds } = req.body;

      if (!Array.isArray(roleIds)) {
        res.status(400).json({
          success: false,
          message: 'roleIds must be an array'
        });
        return;
      }

      const user = await User.findById(userId);
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }

      // Verify all roles exist
      const roles = await Role.find({ _id: { $in: roleIds } });
      if (roles.length !== roleIds.length) {
        res.status(400).json({
          success: false,
          message: 'One or more roles not found'
        });
        return;
      }

      user.roles = roleIds;
      // Keep legacy admin flag in sync for compatibility
      const hasAdminRole = roles.some(r => r.name === 'admin');
      user.role = hasAdminRole ? 'admin' : 'user';
      await user.save();

      res.json({
        success: true,
        message: 'User roles updated successfully',
        data: { user }
      });
    } catch (error) {
      console.error('Assign user roles error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * List users with optional search and role filter
   */
  async listUsers(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { page = '1', limit = '20', search = '', roleId } = req.query as {
        page?: string; limit?: string; search?: string; roleId?: string;
      };

      const pageNum = Math.max(parseInt(page || '1', 10), 1);
      const limitNum = Math.min(Math.max(parseInt(limit || '20', 10), 1), 100);

      const query: any = {};

      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } },
        ];
      }

      if (roleId) {
        query.roles = roleId;
      }

      const [users, total] = await Promise.all([
        User.find(query)
          .populate({ path: 'roles', select: 'name description isSystemRole' })
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum)
          .select('-password'),
        User.countDocuments(query),
      ]);

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            current: pageNum,
            pages: Math.ceil(total / limitNum),
            total,
            limit: limitNum,
          },
        },
      });
    } catch (error) {
      console.error('List users error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  /**
   * Get user roles and permissions
   */
  async getUserPermissions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const user = await User.findById(userId).populate({
        path: 'roles',
        populate: {
          path: 'permissions'
        }
      });

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }

      // Collect all unique permissions from user's roles
      const permissionsSet = new Set();
      (user.roles as any[]).forEach((role: any) => {
        if (role.permissions) {
          role.permissions.forEach((perm: any) => {
            permissionsSet.add(perm.name);
          });
        }
      });

      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            username: user.username,
            email: user.email
          },
          roles: user.roles,
          permissions: Array.from(permissionsSet)
        }
      });
    } catch (error) {
      console.error('Get user permissions error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

