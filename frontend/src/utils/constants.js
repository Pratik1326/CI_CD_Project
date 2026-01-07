// ============================================
// PROJECT STATUS CONSTANTS
// ============================================

export const PROJECT_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  SUCCESS: 'success',
  FAILED: 'failed',
  STOPPED: 'stopped',
  QUEUED: 'queued'
};

// Status colors for badges (Tailwind CSS)
export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  queued: 'bg-gray-100 text-gray-800 border-gray-300',
  cloning: 'bg-blue-100 text-blue-800 border-blue-300 animate-pulse',
  building: 'bg-orange-100 text-orange-800 border-orange-300 animate-pulse',
  deploying: 'bg-purple-100 text-purple-800 border-purple-300 animate-pulse',
  running: 'bg-blue-100 text-blue-800 border-blue-300 animate-pulse',
  success: 'bg-green-100 text-green-800 border-green-300',
  failed: 'bg-red-100 text-red-800 border-red-300',
  stopped: 'bg-gray-100 text-gray-800 border-gray-300'
};

// Status icons
export const STATUS_ICONS = {
  pending: '⏳',
  queued: '📋',
  cloning: '📥',
  building: '🔨',
  deploying: '🚀',
  running: '🔄',
  success: '✅',
  failed: '❌',
  stopped: '⏹️'
};

// ============================================
// USER ROLES
// ============================================

export const USER_ROLES = {
  STUDENT: 'student',
  STAFF: 'staff',
  TEACHER: 'staff', // Alias for staff
  ADMIN: 'admin'
};

// Role display names
export const ROLE_LABELS = {
  student: 'Student',
  staff: 'Teacher/Staff',
  admin: 'Administrator'
};

// Role colors
export const ROLE_COLORS = {
  student: 'bg-blue-100 text-blue-800',
  staff: 'bg-purple-100 text-purple-800',
  admin: 'bg-red-100 text-red-800'
};

// ============================================
// PROJECT TYPES
// ============================================

export const PROJECT_TYPES = {
  WEB: 'web',
  API: 'api',
  FULLSTACK: 'fullstack',
  STATIC: 'static',
  SCRIPT: 'script',
  ML_NOTEBOOK: 'ml-notebook'
};

// Project type labels
export const PROJECT_TYPE_LABELS = {
  web: 'Web Application',
  api: 'REST API',
  fullstack: 'Full Stack',
  static: 'Static Site',
  script: 'Script / CLI',
  'ml-notebook': 'Machine Learning (Notebook)'
};

// Project type icons
export const PROJECT_TYPE_ICONS = {
  web: '🌐',
  api: '🔌',
  fullstack: '🏗️',
  static: '📄',
  script: '⚙️',
  'ml-notebook': '📓'
};

// ============================================
// ACHIEVEMENT SYSTEM
// ============================================

// Achievement categories
export const ACHIEVEMENT_CATEGORIES = {
  MILESTONE: 'milestone',
  EXPERTISE: 'expertise',
  VERSATILITY: 'versatility',
  PERSISTENCE: 'persistence',
  SPEED: 'speed',
  STREAK: 'streak'
};

// Achievement rarity
export const ACHIEVEMENT_RARITY = {
  COMMON: 'common',
  RARE: 'rare',
  EPIC: 'epic',
  LEGENDARY: 'legendary'
};

// Rarity colors
export const RARITY_COLORS = {
  common: 'text-gray-600',
  rare: 'text-blue-600',
  epic: 'text-purple-600',
  legendary: 'text-yellow-600'
};

// Achievement badges
export const ACHIEVEMENT_BADGES = {
  FIRST_STEPS: {
    title: '👶 First Steps',
    description:  'Created your first project',
    points:  10,
    category: 'milestone',
    rarity: 'common'
  },
  FIRST_DEPLOYMENT: {
    title: '🚀 First Deployment',
    description: 'Successfully deployed your first project',
    points: 25,
    category: 'milestone',
    rarity: 'common'
  },
  REACT_BUILDER: {
    title: '⚛️ React Builder',
    description: 'Built and deployed a React application',
    points: 30,
    category: 'expertise',
    rarity: 'rare'
  },
  MERN_CREATOR: {
    title: '🏗️ MERN Creator',
    description: 'Deployed a full MERN stack application',
    points: 75,
    category: 'expertise',
    rarity: 'epic'
  },
  PIPELINE_MASTER: {
    title: '🔧 Pipeline Master',
    description: 'Fixed 5 failed builds successfully',
    points: 50,
    category: 'persistence',
    rarity: 'rare'
  },
  FIVE_PROJECTS: {
    title: '🎯 Getting Started',
    description: 'Successfully deployed 5 projects',
    points: 50,
    category: 'milestone',
    rarity: 'common'
  },
  TEN_PROJECTS: {
    title: '🏆 Prolific Developer',
    description:  'Successfully deployed 10 projects',
    points: 100,
    category: 'milestone',
    rarity: 'rare'
  },
  TWENTY_PROJECTS: {
    title: '💎 Expert Developer',
    description: 'Successfully deployed 20 projects',
    points: 200,
    category: 'milestone',
    rarity: 'epic'
  },
  FIFTY_PROJECTS: {
    title: '👑 Legendary Developer',
    description: 'Successfully deployed 50 projects',
    points: 500,
    category: 'milestone',
    rarity: 'legendary'
  },
  PERFECT_WEEK:  {
    title: '✨ Perfect Week',
    description:  'All projects succeeded in one week',
    points: 40,
    category: 'streak',
    rarity: 'rare'
  },
  SPEED_DEMON: {
    title: '⚡ Speed Demon',
    description: 'Deployed a project in under 2 minutes',
    points: 30,
    category: 'speed',
    rarity: 'rare'
  },
  POLYGLOT: {
    title: '🌍 Polyglot',
    description: 'Deployed projects in 3 different tech stacks',
    points: 60,
    category: 'versatility',
    rarity: 'epic'
  },
  NIGHT_OWL: {
    title:  '🦉 Night Owl',
    description: 'Deployed a project between midnight and 5 AM',
    points: 15,
    category: 'milestone',
    rarity: 'common'
  },
  COMEBACK_KID: {
    title: '💪 Comeback Kid',
    description: 'Fixed a failed deployment within 10 minutes',
    points: 35,
    category: 'persistence',
    rarity: 'rare'
  }
};

// ============================================
// API ENDPOINTS
// ============================================

const API_BASE = '/api';

export const API_ENDPOINTS = {
  // Auth
  LOGIN: `${API_BASE}/users/login`,
  REGISTER: `${API_BASE}/users/register`,
  VERIFY_TOKEN: `${API_BASE}/users/verify`,
  
  // Users
  GET_USERS: `${API_BASE}/users`,
  GET_ME: `${API_BASE}/users/me`,
  GET_USER: (id) => `${API_BASE}/users/${id}`,
  UPDATE_PROFILE: `${API_BASE}/users/profile`,
  UPDATE_USER:  (id) => `${API_BASE}/users/${id}`,
  DELETE_USER: (id) => `${API_BASE}/users/${id}`,
  
  // Projects
  CREATE_PROJECT:  `${API_BASE}/projects/upload`,
  GET_PROJECTS: `${API_BASE}/projects`,
  GET_ALL_PROJECTS: `${API_BASE}/projects/all`,
  GET_PROJECT: (id) => `${API_BASE}/projects/${id}`,
  RUN_PIPELINE: (id) => `${API_BASE}/projects/${id}/run`,
  STOP_PIPELINE: (id) => `${API_BASE}/projects/${id}/stop`,
  GET_LOGS: (id) => `${API_BASE}/projects/${id}/logs`,
  UPDATE_PROJECT: (id) => `${API_BASE}/projects/${id}`,
  DELETE_PROJECT: (id) => `${API_BASE}/projects/${id}`,
  GET_STUDENT_PROJECTS: (studentId) => `${API_BASE}/projects/student/${studentId}`,
  
  // Achievements
  GET_ACHIEVEMENTS: (userId) => `${API_BASE}/achievements/user/${userId}`,
  GET_MY_ACHIEVEMENTS: `${API_BASE}/achievements/my`,
  GET_USER_STATS: (userId) => `${API_BASE}/achievements/${userId}/stats`,
  CREATE_ACHIEVEMENT: `${API_BASE}/achievements`,
  AWARD_ACHIEVEMENT: (studentId) => `${API_BASE}/achievements/${studentId}/award`,
  GET_LEADERBOARD: `${API_BASE}/achievements/leaderboard`,
  
  // Statistics
  DASHBOARD_STATS:  `${API_BASE}/stats/dashboard`,
  STUDENT_STATS: (id) => `${API_BASE}/stats/student/${id}`,
  PROJECT_STATS: `${API_BASE}/stats/projects`
};

// ============================================
// TIMING & POLLING
// ============================================

// Polling intervals (milliseconds)
export const POLLING_INTERVALS = {
  LOGS: 2000,           // 2 seconds - pipeline logs
  PROJECT_STATUS: 5000, // 5 seconds - project status
  DASHBOARD:  30000,     // 30 seconds - dashboard stats
  ACHIEVEMENTS: 60000   // 60 seconds - achievements
};

// Timeout durations
export const TIMEOUTS = {
  API_REQUEST: 30000,   // 30 seconds
  BUILD:  600000,        // 10 minutes
  TOAST: 3000,          // 3 seconds
  DEBOUNCE: 500         // 0.5 seconds
};

// ============================================
// FILE UPLOAD
// ============================================

// Max file upload size (bytes)
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

// Supported file extensions
export const ALLOWED_FILE_EXTENSIONS = ['. zip', '.tar', '.gz', '. tar.gz'];

// File size labels
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

// ============================================
// UI CONSTANTS
// ============================================

// Toast notification types
export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Toast colors
export const TOAST_COLORS = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning:  'bg-yellow-500',
  info: 'bg-blue-500'
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50, 100]
};

// Date formats
export const DATE_FORMATS = {
  FULL: 'MMMM DD, YYYY HH:mm: ss',
  SHORT: 'MMM DD, YYYY',
  TIME: 'HH:mm: ss',
  RELATIVE: 'relative' // e.g., "2 hours ago"
};

// ============================================
// VALIDATION
// ============================================

// Password requirements
export const PASSWORD_RULES = {
  MIN_LENGTH:  6,
  MAX_LENGTH: 128,
  REQUIRE_UPPERCASE: false,
  REQUIRE_LOWERCASE: false,
  REQUIRE_NUMBER: false,
  REQUIRE_SPECIAL: false
};

// Email regex
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GitHub repo URL regex
export const GITHUB_REPO_REGEX = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;

// ============================================
// LOCAL STORAGE KEYS
// ============================================

export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language',
  RECENT_PROJECTS: 'recentProjects'
};

// ============================================
// FEATURE FLAGS
// ============================================

export const FEATURES = {
  ACHIEVEMENTS_ENABLED: true,
  LEADERBOARD_ENABLED: true,
  NOTIFICATIONS_ENABLED:  true,
  DARK_MODE_ENABLED: false,
  FILE_UPLOAD_ENABLED: false,
  MANUAL_ACHIEVEMENTS: true
};

// ============================================
// ERROR MESSAGES
// ============================================

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Unauthorized. Please login again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error.  Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  TIMEOUT: 'Request timeout. Please try again.'
};

// ============================================
// SUCCESS MESSAGES
// ============================================

export const SUCCESS_MESSAGES = {
  LOGIN:  'Login successful! ',
  REGISTER: 'Registration successful!',
  PROJECT_CREATED: 'Project created successfully!',
  PROJECT_UPDATED: 'Project updated successfully!',
  PROJECT_DELETED: 'Project deleted successfully!',
  PIPELINE_STARTED: 'Pipeline started successfully!',
  ACHIEVEMENT_EARNED: 'Achievement earned! ',
  PROFILE_UPDATED: 'Profile updated successfully!'
};

// ============================================
// EXPORTS
// ============================================

export default {
  PROJECT_STATUS,
  STATUS_COLORS,
  STATUS_ICONS,
  USER_ROLES,
  ROLE_LABELS,
  ROLE_COLORS,
  PROJECT_TYPES,
  PROJECT_TYPE_LABELS,
  PROJECT_TYPE_ICONS,
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_RARITY,
  RARITY_COLORS,
  ACHIEVEMENT_BADGES,
  API_ENDPOINTS,
  POLLING_INTERVALS,
  TIMEOUTS,
  MAX_FILE_SIZE,
  ALLOWED_FILE_EXTENSIONS,
  TOAST_TYPES,
  TOAST_COLORS,
  PAGINATION,
  DATE_FORMATS,
  PASSWORD_RULES,
  EMAIL_REGEX,
  GITHUB_REPO_REGEX,
  STORAGE_KEYS,
  FEATURES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  formatFileSize
};