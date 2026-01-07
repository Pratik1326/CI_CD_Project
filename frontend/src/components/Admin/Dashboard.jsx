import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import StatusBadge from '../Shared/StatusBadge';
import { 
  Users, 
  FolderGit2, 
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  Shield,
  BarChart3,
  Activity,
  UserCheck,
  UserX,
  Database,
  Server,
  Award
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalAdmins: 0,
    totalProjects: 0,
    successfulProjects: 0,
    failedProjects: 0,
    pendingProjects: 0,
    runningProjects: 0,
    totalAchievements: 0,
    successRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load all data in parallel
      const [projectsData, usersData, achievementsData] = await Promise.all([
        api.projects.getAllProjects().catch(() => ({ projects: [] })),
        api.auth.getAllUsers().catch(() => ({ users: [] })),
        api.achievements.getAllAchievements().catch(() => ({ achievements: [] }))
      ]);

      const projectsList = projectsData?.projects || [];
      const usersList = usersData?.users || [];
      const achievementsList = achievementsData?.achievements || [];

      setProjects(projectsList);
      setUsers(usersList);
      setAchievements(achievementsList);
      calculateStats(projectsList, usersList, achievementsList);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (projectList, userList, achievementList) => {
    const students = userList.filter(u => u.role === 'student');
    const teachers = userList. filter(u => u.role === 'staff' || u.role === 'teacher');
    const admins = userList.filter(u => u. role === 'admin');
    
    const successful = projectList.filter(p => p. status === 'success');
    const failed = projectList.filter(p => p.status === 'failed');
    const pending = projectList.filter(p => p.status === 'pending');
    const running = projectList.filter(p => p.status === 'running');
    
    const successRate = projectList.length > 0 
      ? Math.round((successful.length / projectList.length) * 100) 
      : 0;

    setStats({
      totalUsers: userList.length,
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalAdmins: admins.length,
      totalProjects: projectList. length,
      successfulProjects: successful.length,
      failedProjects: failed.length,
      pendingProjects: pending.length,
      runningProjects: running.length,
      totalAchievements: achievementList.length,
      successRate
    });
  };

  const getProjectTypeDistribution = () => {
    const distribution = {};
    projects.forEach(project => {
      const type = project.type || 'unknown';
      distribution[type] = (distribution[type] || 0) + 1;
    });
    return distribution;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="large" text="Loading admin dashboard..." />
      </div>
    );
  }

  const typeDistribution = getProjectTypeDistribution();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="text-red-600" size={36} />
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            System overview and management console
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg mb-6">
            {error}
            <button 
              onClick={loadDashboardData}
              className="ml-4 text-sm underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* User Stats */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users size={20} />
            User Statistics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Users */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow cursor-pointer"
                 onClick={() => navigate('/admin/users')}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="text-blue-600" size={24} />
                </div>
              </div>
            </div>

            {/* Students */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Students</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalStudents}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {stats.totalUsers > 0 ? Math.round((stats.totalStudents / stats.totalUsers) * 100) : 0}% of users
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <UserCheck className="text-green-600" size={24} />
                </div>
              </div>
            </div>

            {/* Teachers/Staff */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Teachers</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats. totalTeachers}</p>
                  <p className="text-xs text-gray-500 mt-1">Staff members</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Activity className="text-purple-600" size={24} />
                </div>
              </div>
            </div>

            {/* Admins */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Admins</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalAdmins}</p>
                  <p className="text-xs text-gray-500 mt-1">System administrators</p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <Shield className="text-red-600" size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Project Stats */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FolderGit2 size={20} />
            Project Statistics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Total Projects */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-indigo-500 hover:shadow-xl transition-shadow cursor-pointer"
                 onClick={() => navigate('/admin/projects')}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalProjects}</p>
                </div>
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Database className="text-indigo-600" size={24} />
                </div>
              </div>
            </div>

            {/* Successful */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Success</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{stats.successfulProjects}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="text-green-600" size={24} />
                </div>
              </div>
            </div>

            {/* Failed */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500 hover: shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Failed</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">{stats.failedProjects}</p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="text-red-600" size={24} />
                </div>
              </div>
            </div>

            {/* Running */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Running</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{stats.runningProjects}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Server className="text-blue-600" size={24} />
                </div>
              </div>
            </div>

            {/* Success Rate */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-yellow-500 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Success Rate</p>
                  <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.successRate}%</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="text-yellow-600" size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Achievements Stats */}
        {stats.totalAchievements > 0 && (
          <div className="mb-6">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Total Achievements Awarded</p>
                  <p className="text-4xl font-bold mt-2">{stats.totalAchievements}</p>
                </div>
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Award size={32} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => navigate('/admin/users')}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users size={24} />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-lg">Manage Users</h3>
                <p className="text-blue-100 text-sm">View and manage all system users</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/admin/projects')}
            className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <FolderGit2 size={24} />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-lg">View All Projects</h3>
                <p className="text-purple-100 text-sm">Monitor all student projects</p>
              </div>
            </div>
          </button>
        </div>

        {/* Project Type Distribution */}
        <div className="bg-white rounded-lg shadow-lg mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 size={24} className="text-blue-600" />
              Project Type Distribution
            </h2>
          </div>
          <div className="p-6">
            {Object.keys(typeDistribution).length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {Object.entries(typeDistribution).map(([type, count]) => (
                  <div key={type} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 text-center border-2 border-gray-200 hover:border-blue-400 transition-colors">
                    <p className="text-3xl font-bold text-gray-900">{count}</p>
                    <p className="text-sm text-gray-600 capitalize mt-1">{type}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {Math.round((count / projects.length) * 100)}%
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No project data available</p>
            )}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="bg-white rounded-lg shadow-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Recent Projects</h2>
            {projects.length > 10 && (
              <button 
                onClick={() => navigate('/admin/projects')}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                View All →
              </button>
            )}
          </div>

          {projects.length === 0 ?  (
            <div className="px-6 py-12 text-center">
              <FolderGit2 className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No projects yet</h3>
              <p className="text-gray-500">Projects will appear here once users start uploading</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {projects.slice(0, 10).map((project) => (
                    <tr 
                      key={project._id} 
                      className="hover: bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/admin/projects/${project._id}/logs`)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {project.student?. name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500 capitalize">
                          {project.student?.role || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{project.name}</div>
                        <div className="text-sm text-gray-500 line-clamp-1">{project.description}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="badge badge-info capitalize">{project.type}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={project.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;