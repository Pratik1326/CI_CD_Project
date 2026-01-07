import axiosInstance from '../utils/axios';
import { API_ENDPOINTS } from '../utils/constants';

// ============================================
// AUTH API CALLS
// ============================================

export const authAPI = {
  // Login user
  login: async (email, password) => {
    const response = await axiosInstance. post(API_ENDPOINTS.LOGIN, { email, password });
    return response.data;
  },

  // Register new user
  register: async (name, email, password, role = 'student') => {
    const response = await axiosInstance.post(API_ENDPOINTS.REGISTER, { 
      name, 
      email, 
      password, 
      role 
    });
    return response.data;
  },

  // Verify token (optional - for token validation)
  verifyToken: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS. VERIFY_TOKEN || '/users/me');
    return response. data;
  },

  // Get all users (admin only)
  getAllUsers: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_USERS);
    return response.data;
  }
};

// ============================================
// USER API CALLS
// ============================================

export const userAPI = {
  // Get current user info
  getMe: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_ME || '/users/me');
    return response. data;
  },

  // Update user profile
  updateProfile: async (updateData) => {
    const response = await axiosInstance.put(API_ENDPOINTS. UPDATE_PROFILE || '/users/profile', updateData);
    return response.data;
  },

  // Get user by ID (admin/staff only)
  getUserById: async (userId) => {
    const response = await axiosInstance.get(API_ENDPOINTS. GET_USER(userId) || `/users/${userId}`);
    return response.data;
  },

  // Get all users (admin only)
  getAllUsers: async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_USERS);
    return response.data;
  },

  // Update user role (admin only)
  updateUserRole: async (userId, role) => {
    const response = await axiosInstance.put(`/users/${userId}/role`, { role });
    return response.data;
  },

  // Delete user (admin only)
  deleteUser: async (userId) => {
    const response = await axiosInstance. delete(`/users/${userId}`);
    return response.data;
  }
};

// ============================================
// PROJECT API CALLS
// ============================================

export const projectAPI = {
  // Create new project
  createProject: async (projectData) => {
    const response = await axiosInstance.post(API_ENDPOINTS.CREATE_PROJECT, projectData);
    return response.data;
  },

  // Get all projects for logged-in user
  getProjects:  async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_PROJECTS);
    return response.data;
  },

  // Get single project by ID
  getProjectById: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_PROJECT(id));
    return response.data;
  },

  // Run CI/CD pipeline for a project
  runPipeline: async (id) => {
    const response = await axiosInstance.post(API_ENDPOINTS.RUN_PIPELINE(id));
    return response.data;
  },

  // Get pipeline logs for a project
  getLogs: async (id) => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_LOGS(id));
    return response.data;
  },

  // Update project
  updateProject: async (id, updateData) => {
    const response = await axiosInstance.put(API_ENDPOINTS.UPDATE_PROJECT(id), updateData);
    return response.data;
  },

  // Delete project
  deleteProject: async (id) => {
    const response = await axiosInstance.delete(API_ENDPOINTS.DELETE_PROJECT(id));
    return response.data;
  },

  // Get all projects (staff/admin only)
  getAllProjects: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const url = params ? `${API_ENDPOINTS.GET_ALL_PROJECTS || '/projects/all'}?${params}` : (API_ENDPOINTS.GET_ALL_PROJECTS || '/projects/all');
    const response = await axiosInstance.get(url);
    return response.data;
  },

  // Get projects by student ID (staff/admin only)
  getProjectsByStudent: async (studentId) => {
    const response = await axiosInstance.get(`/projects/student/${studentId}`);
    return response.data;
  },

  // Add feedback to a project (staff/admin only)
  addFeedback: async (id, feedbackData) => {
    const response = await axiosInstance.post(`/api/projects/${id}/feedback`, feedbackData);
    return response.data;
  },

  // Get feedback for a project
  getFeedback: async (id) => {
    const response = await axiosInstance.get(`/api/projects/${id}/feedback`);
    return response.data;
  },

  // Delete feedback (staff/admin only)
  deleteFeedback: async (id) => {
    const response = await axiosInstance.delete(`/api/projects/${id}/feedback`);
    return response.data;
  },

  // Get notebook preview HTML (for ml-notebook projects)
  getNotebookPreview: async (id) => {
    const response = await axiosInstance.get(`/api/projects/${id}/notebook-preview`);
    return response.data;
  }
};

// ============================================
// ACHIEVEMENT API CALLS
// ============================================

export const achievementAPI = {
  // Get achievements for a user
  getUserAchievements: async (userId) => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_ACHIEVEMENTS(userId));
    return response.data;
  },

  // Get current user's achievements
  getMyAchievements:  async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.GET_MY_ACHIEVEMENTS || '/api/achievements/me');
    return response.data;
  },

  // Get achievement stats for a user
  getUserStats: async (userId) => {
    const response = await axiosInstance.get(`/achievements/${userId}/stats`);
    return response.data;
  },

  // Create new achievement (admin/teacher only)
  createAchievement: async (achievementData) => {
    const response = await axiosInstance.post(API_ENDPOINTS.CREATE_ACHIEVEMENT, achievementData);
    return response. data;
  },

  // Manually award achievement (admin/staff only)
  awardAchievement: async (studentId, achievementData) => {
    const response = await axiosInstance. post(`/achievements/${studentId}/award`, achievementData);
    return response.data;
  },

  // Get leaderboard
  getLeaderboard: async (limit = 10) => {
    const response = await axiosInstance.get(`/api/achievements/leaderboard?limit=${limit}`);
    return response.data;
  },

  // Get all achievements (admin/staff)
  getAllAchievements: async () => {
    const response = await axiosInstance.get('/api/achievements');
    return response.data;
  }
};

// ============================================
// STATISTICS API CALLS (Admin/Staff)
// ============================================

export const statsAPI = {
  // Get dashboard statistics
  getDashboardStats: async () => {
    const response = await axiosInstance.get('/stats/dashboard');
    return response.data;
  },

  // Get student statistics
  getStudentStats:  async (studentId) => {
    const response = await axiosInstance.get(`/stats/student/${studentId}`);
    return response.data;
  },

  // Get project statistics
  getProjectStats: async () => {
    const response = await axiosInstance. get('/stats/projects');
    return response.data;
  }
};

// ============================================
// EVALUATION API CALLS
// ============================================

export const evaluationAPI = {
  // Get all evaluations
  getAllEvaluations: async () => {
    const response = await axiosInstance.get('/api/evaluations');
    return response.data;
  },

  // Get single evaluation by ID
  getEvaluationById: async (id) => {
    const response = await axiosInstance.get(`/api/evaluations/${id}`);
    return response.data;
  },

  // Create evaluation (teacher only)
  createEvaluation: async (data) => {
    const response = await axiosInstance.post('/api/evaluations', data);
    return response.data;
  },

  // Update evaluation (teacher only)
  updateEvaluation: async (id, data) => {
    const response = await axiosInstance.put(`/api/evaluations/${id}`, data);
    return response.data;
  },

  // Delete evaluation (teacher only)
  deleteEvaluation: async (id) => {
    const response = await axiosInstance.delete(`/api/evaluations/${id}`);
    return response.data;
  },

  // Get submissions for an evaluation (teacher only)
  getEvaluationSubmissions: async (id) => {
    const response = await axiosInstance.get(`/api/evaluations/${id}/submissions`);
    return response.data;
  },

  // Assign marks to a submission (teacher only)
  assignMarks: async (submissionId, data) => {
    const response = await axiosInstance.post(`/api/evaluations/submissions/${submissionId}/marks`, data);
    return response.data;
  },

  // Download evaluation report (teacher only)
  downloadReport: async (id) => {
    const response = await axiosInstance.get(`/api/evaluations/${id}/report`, {
      responseType: 'blob'
    });
    return response;
  },

  // Submit to evaluation (student only)
  submitToEvaluation: async (data) => {
    const response = await axiosInstance.post('/api/evaluations/submit', data);
    return response.data;
  },

  // Get my submissions (student only)
  getMySubmissions: async () => {
    const response = await axiosInstance.get('/api/evaluations/my-submissions');
    return response.data;
  }
};

// ============================================
// SET AUTH TOKEN HELPER
// ============================================

export const setAuthToken = (token) => {
  if (token) {
    axiosInstance.defaults. headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete axiosInstance.defaults.headers. common['Authorization'];
    localStorage. removeItem('token');
  }
};

// Initialize token from localStorage on import
const storedToken = localStorage.getItem('token');
if (storedToken) {
  setAuthToken(storedToken);
}

// ============================================
// EXPORT ALL APIs
// ============================================

const api = {
  auth: authAPI,
  users: userAPI,
  projects: projectAPI,
  achievements: achievementAPI,
  stats: statsAPI,
  evaluations: evaluationAPI,
  setAuthToken
};

export default api;