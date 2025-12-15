/**
 * Script to seed IAM system with default data
 * Run with: npx ts-node src/scripts/seed-iam.ts
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Permission from '../models/Permission';
import Role from '../models/Role';
import User from '../models/User';

dotenv.config();

const seedIAM = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cloud-code-judge';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Create permissions
    const permissions = [
      { name: 'problems.create', description: 'Create problems', resource: 'problems', action: 'create' },
      { name: 'problems.read', description: 'View problems', resource: 'problems', action: 'read' },
      { name: 'problems.update', description: 'Update problems', resource: 'problems', action: 'update' },
      { name: 'problems.delete', description: 'Delete problems', resource: 'problems', action: 'delete' },
      { name: 'problems.manage', description: 'Manage all problems', resource: 'problems', action: 'manage' },
      { name: 'users.read', description: 'View users', resource: 'users', action: 'read' },
      { name: 'users.update', description: 'Update users', resource: 'users', action: 'update' },
      { name: 'users.delete', description: 'Delete users', resource: 'users', action: 'delete' },
      { name: 'users.manage', description: 'Manage all users', resource: 'users', action: 'manage' },
      { name: 'submissions.read', description: 'View submissions', resource: 'submissions', action: 'read' },
      { name: 'submissions.delete', description: 'Delete submissions', resource: 'submissions', action: 'delete' },
      { name: 'submissions.manage', description: 'Manage all submissions', resource: 'submissions', action: 'manage' },
      { name: 'iam.read', description: 'View IAM settings', resource: 'iam', action: 'read' },
      { name: 'iam.manage', description: 'Manage IAM settings', resource: 'iam', action: 'manage' },
      { name: 'system.view', description: 'View system settings', resource: 'system', action: 'view' },
      { name: 'system.manage', description: 'Manage system settings', resource: 'system', action: 'manage' },
    ];

    console.log('📝 Creating permissions...');
    const createdPermissions = [];
    for (const permData of permissions) {
      const perm = await Permission.findOneAndUpdate(
        { name: permData.name },
        permData,
        { upsert: true, new: true }
      );
      createdPermissions.push(perm);
      console.log(`  ✓ ${perm.name}`);
    }

    // Create roles
    const allPermissionIds = createdPermissions.map(p => p._id);
    const problemsPerms = createdPermissions.filter(p => p.resource === 'problems').map(p => p._id);
    const submissionsPerms = createdPermissions.filter(p => p.resource === 'submissions').map(p => p._id);
    const usersReadPerm = createdPermissions.find(p => p.name === 'users.read')?._id;
    const basicReadPerms = [
      createdPermissions.find(p => p.name === 'problems.read')?._id,
      createdPermissions.find(p => p.name === 'submissions.read')?._id,
    ].filter(Boolean);

    console.log('\n👥 Creating roles...');
    
    // Admin role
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
    console.log(`  ✓ ${adminRole.name} (${adminRole.permissions.length} permissions)`);

    // Moderator role
    const moderatorPerms = [
      ...problemsPerms,
      ...submissionsPerms,
      usersReadPerm
    ].filter(Boolean);
    const moderatorRole = await Role.findOneAndUpdate(
      { name: 'moderator' },
      {
        name: 'moderator',
        description: 'Can manage problems and submissions',
        permissions: moderatorPerms,
        isSystemRole: true
      },
      { upsert: true, new: true }
    );
    console.log(`  ✓ ${moderatorRole.name} (${moderatorRole.permissions.length} permissions)`);

    // User role
    const userRole = await Role.findOneAndUpdate(
      { name: 'user' },
      {
        name: 'user',
        description: 'Basic user permissions',
        permissions: basicReadPerms,
        isSystemRole: true
      },
      { upsert: true, new: true }
    );
    console.log(`  ✓ ${userRole.name} (${userRole.permissions.length} permissions)`);

    // Assign admin role to existing admin users
    console.log('\n🔗 Assigning roles to users...');
    const adminUsers = await User.find({ role: 'admin' });
    for (const user of adminUsers) {
      const adminRoleId = adminRole._id as mongoose.Types.ObjectId;
      if (!user.roles || !user.roles.some((r: any) => r.toString() === adminRoleId.toString())) {
        user.roles = [adminRoleId];
        await user.save();
        console.log(`  ✓ Assigned admin role to ${user.username}`);
      }
    }

    // Assign user role to non-admin users
    const regularUsers = await User.find({ role: { $ne: 'admin' } });
    const userRoleId = userRole._id as mongoose.Types.ObjectId;
    for (const user of regularUsers) {
      if (!user.roles || user.roles.length === 0) {
        user.roles = [userRoleId];
        await user.save();
        console.log(`  ✓ Assigned user role to ${user.username}`);
      }
    }

    console.log('\n✅ IAM seeding completed successfully!');
    console.log(`\n📊 Summary:`);
    console.log(`  - Permissions: ${createdPermissions.length}`);
    console.log(`  - Roles: 3 (admin, moderator, user)`);
    console.log(`  - Users updated: ${adminUsers.length + regularUsers.length}`);

  } catch (error) {
    console.error('❌ Error seeding IAM:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedIAM();

