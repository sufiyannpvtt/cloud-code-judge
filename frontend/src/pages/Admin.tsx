import React, { useState, useEffect } from 'react';
import { iamAPI } from '../services/api';
import toast from 'react-hot-toast';

interface Permission {
  _id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
}

interface Role {
  _id: string;
  name: string;
  description: string;
  permissions: Permission[];
  isSystemRole: boolean;
}

interface UserItem {
  _id: string;
  username: string;
  email: string;
  role: string;
  roles: { _id: string; name: string; description: string }[];
}

const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'roles' | 'permissions' | 'users'>('roles');
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('');
  const [userPagination, setUserPagination] = useState({ current: 1, pages: 1, total: 0, limit: 10 });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
    resource: '',
    action: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rolesRes, permsRes] = await Promise.all([
        iamAPI.getRoles(),
        iamAPI.getPermissions(),
      ]);

      if (rolesRes.success) {
        setRoles(rolesRes.data.roles);
      }
      if (permsRes.success) {
        setPermissions(permsRes.data.permissions);
      }

      // Load users (initial)
      await loadUsers({ page: 1, limit: userPagination.limit, search: userSearch, roleId: userRoleFilter });
    } catch (error) {
      toast.error('Failed to load IAM data');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async (params: { page?: number; limit?: number; search?: string; roleId?: string }) => {
    try {
      const res = await iamAPI.getUsers(params);
      if (res.success) {
        setUsers(res.data.users);
        setUserPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to load users');
    }
  };

  const handleCreateRole = async () => {
    try {
      if (!formData.name || !formData.description) {
        toast.error('Name and description are required');
        return;
      }

      if (editingRole) {
        await iamAPI.updateRole(editingRole._id, formData);
        toast.success('Role updated successfully');
      } else {
        await iamAPI.createRole(formData);
        toast.success('Role created successfully');
      }

      setShowRoleModal(false);
      setEditingRole(null);
      setFormData({ name: '', description: '', permissions: [], resource: '', action: '' });
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save role');
    }
  };

  const handleAssignUserRoles = async () => {
    if (!editingUser) return;
    try {
      await iamAPI.assignUserRoles(editingUser._id, formData.permissions);
      toast.success('User roles updated');
      setShowUserModal(false);
      setEditingUser(null);
      setFormData({ name: '', description: '', permissions: [], resource: '', action: '' });
      await loadUsers({ page: userPagination.current, limit: userPagination.limit, search: userSearch, roleId: userRoleFilter });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update user roles');
    }
  };

  const handleCreatePermission = async () => {
    try {
      if (!formData.name || !formData.description || !formData.resource || !formData.action) {
        toast.error('All fields are required');
        return;
      }

      await iamAPI.createPermission({
        name: formData.name,
        description: formData.description,
        resource: formData.resource,
        action: formData.action,
      });

      toast.success('Permission created successfully');
      setShowPermissionModal(false);
      setFormData({ name: '', description: '', permissions: [], resource: '', action: '' });
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create permission');
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;

    try {
      await iamAPI.deleteRole(roleId);
      toast.success('Role deleted successfully');
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete role');
    }
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      permissions: role.permissions.map(p => p._id),
      resource: '',
      action: '',
    });
    setShowRoleModal(true);
  };

  const togglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(id => id !== permissionId)
        : [...prev.permissions, permissionId],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading IAM data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900">IAM Management</h1>
            <p className="mt-2 text-sm text-gray-600">
              Manage roles, permissions, and users
            </p>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('roles')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'roles'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Roles ({roles.length})
              </button>
              <button
                onClick={() => setActiveTab('permissions')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'permissions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Permissions ({permissions.length})
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === 'users'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Users
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'roles' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Roles</h2>
                  <button
                    onClick={() => {
                      setEditingRole(null);
                      setFormData({ name: '', description: '', permissions: [], resource: '', action: '' });
                      setShowRoleModal(true);
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Create Role
                  </button>
                </div>

                <div className="grid gap-4">
                  {roles.map(role => (
                    <div key={role._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-gray-900">{role.name}</h3>
                            {role.isSystemRole && (
                              <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                                System
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm text-gray-600">{role.description}</p>
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              Permissions ({role.permissions.length}):
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {role.permissions.map(perm => (
                                <span
                                  key={perm._id}
                                  className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded"
                                >
                                  {perm.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditRole(role)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            Edit
                          </button>
                          {!role.isSystemRole && (
                            <button
                              onClick={() => handleDeleteRole(role._id)}
                              className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'permissions' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Permissions</h2>
                  <button
                    onClick={() => setShowPermissionModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Create Permission
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Resource
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {permissions.map(perm => (
                        <tr key={perm._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {perm.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">{perm.description}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {perm.resource}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {perm.action}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                      placeholder="Search by email or username"
                      className="border border-gray-300 rounded-md px-3 py-2 w-64"
                    />
                    <select
                      value={userRoleFilter}
                      onChange={e => setUserRoleFilter(e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">All roles</option>
                      {roles.map(role => (
                        <option key={role._id} value={role._id}>{role.name}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => loadUsers({ page: 1, limit: userPagination.limit, search: userSearch, roleId: userRoleFilter })}
                      className="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700"
                    >
                      Apply
                    </button>
                  </div>
                  <div className="text-sm text-gray-500">
                    Page {userPagination.current} of {userPagination.pages} ({userPagination.total} users)
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roles</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map(user => (
                        <tr key={user._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.roles.length === 0 ? (
                              <span className="text-gray-400">None</span>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                {user.roles.map(r => (
                                  <span key={r._id} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                                    {r.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <button
                              onClick={() => {
                                setEditingUser(user);
                                setFormData({
                                  name: '',
                                  description: '',
                                  permissions: user.roles.map(r => r._id),
                                  resource: '',
                                  action: '',
                                });
                                setShowUserModal(true);
                              }}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Manage Roles
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-600">
                    Showing {users.length} of {userPagination.total} users
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={userPagination.current <= 1}
                      onClick={() => loadUsers({ page: userPagination.current - 1, limit: userPagination.limit, search: userSearch, roleId: userRoleFilter })}
                      className="px-3 py-2 border rounded-md disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      disabled={userPagination.current >= userPagination.pages}
                      onClick={() => loadUsers({ page: userPagination.current + 1, limit: userPagination.limit, search: userSearch, roleId: userRoleFilter })}
                      className="px-3 py-2 border rounded-md disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingRole ? 'Edit Role' : 'Create Role'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="e.g., moderator"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  rows={3}
                  placeholder="Role description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                <div className="border border-gray-300 rounded-md p-4 max-h-60 overflow-y-auto">
                  {permissions.map(perm => (
                    <label key={perm._id} className="flex items-center py-2">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(perm._id)}
                        onChange={() => togglePermission(perm._id)}
                        className="mr-2"
                      />
                      <span className="text-sm">
                        <span className="font-medium">{perm.name}</span>
                        <span className="text-gray-500 ml-2">- {perm.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setEditingRole(null);
                  setFormData({ name: '', description: '', permissions: [], resource: '', action: '' });
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRole}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                {editingRole ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permission Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">Create Permission</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="e.g., problems.create"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  rows={2}
                  placeholder="Permission description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Resource</label>
                <select
                  value={formData.resource}
                  onChange={e => setFormData({ ...formData, resource: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="">Select resource</option>
                  <option value="problems">Problems</option>
                  <option value="users">Users</option>
                  <option value="submissions">Submissions</option>
                  <option value="leaderboard">Leaderboard</option>
                  <option value="system">System</option>
                  <option value="iam">IAM</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                <select
                  value={formData.action}
                  onChange={e => setFormData({ ...formData, action: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="">Select action</option>
                  <option value="create">Create</option>
                  <option value="read">Read</option>
                  <option value="update">Update</option>
                  <option value="delete">Delete</option>
                  <option value="manage">Manage</option>
                  <option value="view">View</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowPermissionModal(false);
                  setFormData({ name: '', description: '', permissions: [], resource: '', action: '' });
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePermission}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Role Modal */}
      {showUserModal && editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Manage Roles for {editingUser.username}</h2>
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                Assign IAM roles to control access. Selecting the <strong>admin</strong> role grants full access.
              </div>
              <div className="border border-gray-300 rounded-md p-4 max-h-80 overflow-y-auto">
                {roles.map(role => (
                  <label key={role._id} className="flex items-center py-2">
                    <input
                      type="checkbox"
                      checked={formData.permissions.includes(role._id)}
                      onChange={() =>
                        togglePermission(role._id)
                      }
                      className="mr-2"
                    />
                    <span className="text-sm">
                      <span className="font-medium">{role.name}</span>
                      <span className="text-gray-500 ml-2">- {role.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowUserModal(false);
                  setEditingUser(null);
                  setFormData({ name: '', description: '', permissions: [], resource: '', action: '' });
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignUserRoles}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
