import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API response interface
interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

// Auth API
export const authAPI = {
  login: async (email: string, password: string): Promise<ApiResponse> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (username: string, email: string, password: string): Promise<ApiResponse> => {
    const response = await api.post('/auth/register', { username, email, password });
    return response.data;
  },

  getProfile: async (token?: string): Promise<ApiResponse> => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.get('/auth/profile', { headers });
    return response.data;
  },

  updateProfile: async (data: { username?: string; email?: string }): Promise<ApiResponse> => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<ApiResponse> => {
    const response = await api.put('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },
};

// Problems API
export const problemsAPI = {
  getProblems: async (params?: {
    page?: number;
    limit?: number;
    difficulty?: string;
    tags?: string[];
    search?: string;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<ApiResponse> => {
    const response = await api.get('/problems', { params });
    return response.data;
  },

  getProblem: async (id: string): Promise<ApiResponse> => {
    const response = await api.get(`/problems/${id}`);
    return response.data;
  },

  getProblemStats: async (id: string): Promise<ApiResponse> => {
    const response = await api.get(`/problems/${id}/stats`);
    return response.data;
  },

  getMyProgress: async (): Promise<ApiResponse> => {
    const response = await api.get('/problems/my/progress');
    return response.data;
  },

  getTags: async (): Promise<ApiResponse> => {
    const response = await api.get('/problems/tags');
    return response.data;
  },

  createProblem: async (data: any): Promise<ApiResponse> => {
    const response = await api.post('/problems', data);
    return response.data;
  },

  updateProblem: async (id: string, data: any): Promise<ApiResponse> => {
    const response = await api.put(`/problems/${id}`, data);
    return response.data;
  },

  deleteProblem: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/problems/${id}`);
    return response.data;
  },
};

// Submissions API
export const submissionsAPI = {
  submitCode: async (data: {
    problemId: string;
    code: string;
    language: string;
  }): Promise<ApiResponse> => {
    const response = await api.post('/submissions', data);
    return response.data;
  },

  runCode: async (data: {
    problemId: string;
    code: string;
    language: string;
  }): Promise<ApiResponse> => {
    const response = await api.post('/submissions/run', data);
    return response.data;
  },

  getSubmission: async (id: string): Promise<ApiResponse> => {
    const response = await api.get(`/submissions/${id}`);
    return response.data;
  },

  getUserSubmissions: async (params?: {
    page?: number;
    limit?: number;
    problemId?: string;
    verdict?: string;
  }): Promise<ApiResponse> => {
    const response = await api.get('/submissions/my-submissions', { params });
    return response.data;
  },

  getAllSubmissions: async (params?: {
    page?: number;
    limit?: number;
    problemId?: string;
    userId?: string;
    verdict?: string;
    status?: string;
  }): Promise<ApiResponse> => {
    const response = await api.get('/submissions', { params });
    return response.data;
  },

  rejudgeSubmission: async (id: string): Promise<ApiResponse> => {
    const response = await api.post(`/submissions/${id}/rejudge`);
    return response.data;
  },
};

// Leaderboard API
export const leaderboardAPI = {
  getLeaderboard: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse> => {
    const response = await api.get('/leaderboard', { params });
    return response.data;
  },

  getUserStats: async (): Promise<ApiResponse> => {
    const response = await api.get('/leaderboard/my-stats');
    return response.data;
  },

  getUserRank: async (): Promise<ApiResponse> => {
    const response = await api.get('/leaderboard/my-rank');
    return response.data;
  },

  getTopPerformers: async (limit?: number): Promise<ApiResponse> => {
    const response = await api.get('/leaderboard/top-performers', { params: { limit } });
    return response.data;
  },

  getRecentActivity: async (limit?: number): Promise<ApiResponse> => {
    const response = await api.get('/leaderboard/recent-activity', { params: { limit } });
    return response.data;
  },

  updateRanks: async (): Promise<ApiResponse> => {
    const response = await api.post('/leaderboard/update-ranks');
    return response.data;
  },
};

// IAM API
export const iamAPI = {
  // Permissions
  getPermissions: async (): Promise<ApiResponse> => {
    const response = await api.get('/iam/permissions');
    return response.data;
  },

  createPermission: async (data: {
    name: string;
    description: string;
    resource: string;
    action: string;
  }): Promise<ApiResponse> => {
    const response = await api.post('/iam/permissions', data);
    return response.data;
  },

  // Roles
  getRoles: async (): Promise<ApiResponse> => {
    const response = await api.get('/iam/roles');
    return response.data;
  },

  getRole: async (roleId: string): Promise<ApiResponse> => {
    const response = await api.get(`/iam/roles/${roleId}`);
    return response.data;
  },

  createRole: async (data: {
    name: string;
    description: string;
    permissions: string[];
  }): Promise<ApiResponse> => {
    const response = await api.post('/iam/roles', data);
    return response.data;
  },

  updateRole: async (roleId: string, data: {
    name?: string;
    description?: string;
    permissions?: string[];
  }): Promise<ApiResponse> => {
    const response = await api.put(`/iam/roles/${roleId}`, data);
    return response.data;
  },

  deleteRole: async (roleId: string): Promise<ApiResponse> => {
    const response = await api.delete(`/iam/roles/${roleId}`);
    return response.data;
  },

  // Users
  getUsers: async (params?: { search?: string; roleId?: string; page?: number; limit?: number }): Promise<ApiResponse> => {
    const response = await api.get('/iam/users', { params });
    return response.data;
  },

  // User Roles
  assignUserRoles: async (userId: string, roleIds: string[]): Promise<ApiResponse> => {
    const response = await api.put(`/iam/users/${userId}/roles`, { roleIds });
    return response.data;
  },

  getUserPermissions: async (userId: string): Promise<ApiResponse> => {
    const response = await api.get(`/iam/users/${userId}/permissions`);
    return response.data;
  },
};

export default api;
