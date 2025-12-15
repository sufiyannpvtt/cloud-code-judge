# IAM System Usage Guide

## Overview

The Identity and Access Management (IAM) system provides fine-grained permission control for the Cloud Code Judge platform. It allows you to create custom roles with specific permissions and assign them to users.

## Architecture

### Components

1. **Permissions**: Granular access controls (e.g., `problems.create`, `users.delete`)
2. **Roles**: Collections of permissions (e.g., `admin`, `moderator`, `user`)
3. **User Roles**: Users can have multiple roles assigned

### Default Setup

The system automatically initializes with:

- **20+ Permissions** across resources: problems, users, submissions, iam, system
- **3 Default Roles**:
  - `admin`: Full system access (all permissions)
  - `moderator`: Can manage problems and submissions
  - `user`: Basic read permissions

## Backend Usage

### Protecting Routes with Permissions

```typescript
import { requirePermission, requireAnyPermission } from '../middleware/iam';

// Require a specific permission
router.post('/problems', 
  authenticateToken,
  requirePermission('problems.create'),
  createProblem
);

// Require any of multiple permissions
router.delete('/users/:id',
  authenticateToken,
  requireAnyPermission(['users.delete', 'users.manage']),
  deleteUser
);
```

### Checking Permissions in Controllers

```typescript
import User from '../models/User';

// Load user with roles and permissions
const user = await User.findById(userId).populate({
  path: 'roles',
  populate: { path: 'permissions' }
});

// Check if user has permission
const hasPermission = user.roles.some(role => 
  role.permissions.some(perm => perm.name === 'problems.create')
);
```

## Frontend Usage

### Accessing IAM API

```typescript
import { iamAPI } from '../services/api';

// Get all roles
const roles = await iamAPI.getRoles();

// Create a new role
await iamAPI.createRole({
  name: 'editor',
  description: 'Can edit problems',
  permissions: ['problems.read', 'problems.update']
});

// Assign roles to user
await iamAPI.assignUserRoles(userId, [roleId1, roleId2]);
```

## Admin Dashboard

Access the IAM management dashboard at `/admin` (requires admin login).

### Features

1. **Roles Tab**:
   - View all roles with their permissions
   - Create new custom roles
   - Edit existing roles
   - Delete non-system roles
   - Assign permissions to roles

2. **Permissions Tab**:
   - View all available permissions
   - Create new custom permissions
   - See permissions organized by resource

## API Endpoints

### Permissions

- `GET /api/iam/permissions` - List all permissions
- `POST /api/iam/permissions` - Create new permission

### Roles

- `GET /api/iam/roles` - List all roles
- `GET /api/iam/roles/:roleId` - Get role details
- `POST /api/iam/roles` - Create new role
- `PUT /api/iam/roles/:roleId` - Update role
- `DELETE /api/iam/roles/:roleId` - Delete role

### User Roles

- `PUT /api/iam/users/:userId/roles` - Assign roles to user
- `GET /api/iam/users/:userId/permissions` - Get user's permissions

## Permission Naming Convention

Permissions follow the pattern: `{resource}.{action}`

- **Resources**: `problems`, `users`, `submissions`, `leaderboard`, `system`, `iam`
- **Actions**: `create`, `read`, `update`, `delete`, `manage`, `view`

Examples:
- `problems.create` - Create new problems
- `users.delete` - Delete users
- `submissions.manage` - Full control over submissions
- `iam.manage` - Manage IAM settings

## Best Practices

1. **Use Specific Permissions**: Prefer specific permissions over broad ones
   - ✅ `problems.create` instead of `problems.manage` when only creation is needed

2. **Role Hierarchy**: Create roles that make sense for your use case
   - Editor: Can create and update but not delete
   - Moderator: Can manage content but not users
   - Viewer: Read-only access

3. **System Roles**: Don't delete system roles (`admin`, `moderator`, `user`)
   - They are protected and required for basic functionality

4. **User Assignment**: Users can have multiple roles
   - Combine roles for flexible access control
   - Example: User with both `editor` and `moderator` roles

## Migration from Legacy Role System

The system maintains backward compatibility with the legacy `role` field (`user`/`admin`). 

- Legacy `admin` users automatically get the `admin` IAM role
- Legacy `user` users automatically get the `user` IAM role
- New IAM system takes precedence when checking permissions

## Troubleshooting

### Permission Denied Errors

1. Check if user has the required role assigned
2. Verify the role has the necessary permissions
3. Check middleware order (authentication before permission check)

### Roles Not Appearing

1. Ensure IAM system initialized on server startup
2. Check MongoDB connection
3. Verify admin user is logged in

### System Role Protection

- System roles cannot be deleted
- System roles cannot be renamed
- This prevents breaking the core functionality

## Example: Creating a Custom Role

```typescript
// 1. Create permissions (if needed)
await iamAPI.createPermission({
  name: 'problems.review',
  description: 'Review problems before publication',
  resource: 'problems',
  action: 'read'
});

// 2. Create role with permissions
await iamAPI.createRole({
  name: 'reviewer',
  description: 'Can review problems',
  permissions: [
    'problems.read',
    'problems.review',
    'problems.update' // Can update after review
  ]
});

// 3. Assign to user
await iamAPI.assignUserRoles(userId, [reviewerRoleId]);
```

## Security Notes

- All IAM endpoints require admin authentication
- Permission checks happen server-side
- Frontend UI is for convenience only
- Never trust client-side permission checks

