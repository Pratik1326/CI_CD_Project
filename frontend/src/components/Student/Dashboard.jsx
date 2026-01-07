import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import StatusBadge from '../Shared/StatusBadge';
import { FolderGit2, Upload, Trophy, TrendingUp, CheckCircle, XCircle, Clock, PlayCircle, Award, Zap } from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, running: 0, success: 0, failed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadProjects, 5000); 
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadProjects(), loadAchievements()]);
    } catch (err) {
      setError('Failed to load dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ---------------------- FIXED ----------------------
  const loadProjects = async () => {
    try {
      const response = await api.projects.getProjects();

      // Backend returns: { success, count, projects }
      const list = response?.projects || [];

      setProjects(list);
      calculateStats(list);
    } catch (err) {
      console.error('Failed to load projects:', err);
    }
  };

  // ---------------------- FIXED ----------------------
  const loadAchievements = async () => {
    try {
      const response = await api.achievements.getMyAchievements();

      // Backend returns: { success, achievements: [] }
      setAchievements(response?.achievements || []);
    } catch (err) {
      console.error('Failed to load achievements:', err);
    }
  };

  // ---------------------- FIXED ----------------------
  const calculateStats = (list = []) => {
    const stats = {
      total: list.length || 0,
      pending: list.filter(p => ['queued', 'pending'].includes(p.status)).length,
      running: list.filter(p => ['cloning', 'building', 'deploying', 'running'].includes(p.status)).length,
      success: list.filter(p => p.status === 'success').length,
      failed: list.filter(p => p.status === 'failed').length
    };
    setStats(stats);
  };

  const getSuccessRate = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.success / stats.total) * 100);
  };

  const getTotalPoints = () => {
    return achievements.reduce((sum, ach) => sum + (ach.points || 0), 0);
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user.name}! 👋
          </h1>
          <p className="text-gray-600 mt-2">Here's an overview of your CI/CD projects</p>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">

          {/* Total Projects */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Projects</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <FolderGit2 className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          {/* Successful */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Successful</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.success}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          {/* Failed */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.failed}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="text-red-600" size={24} />
              </div>
            </div>
          </div>

          {/* Success Rate */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Success Rate</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{getSuccessRate()}%</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <TrendingUp className="text-purple-600" size={24} />
              </div>
            </div>
          </div>

          {/* Total Points */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Points</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{getTotalPoints()}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Award className="text-yellow-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link to="/projects/upload" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Upload size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg">Upload Project</h3>
              <p className="text-blue-100 text-sm">Deploy new application</p>
            </div>
          </Link>

          <Link to="/projects" className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <FolderGit2 size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg">My Projects</h3>
              <p className="text-green-100 text-sm">View all deployments</p>
            </div>
          </Link>

          <Link to="/achievements" className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Trophy size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg">Achievements</h3>
              <p className="text-yellow-100 text-sm">View {achievements.length} badges</p>
            </div>
          </Link>

          <Link to="/student/evaluations" className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Award size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg">Evaluations</h3>
              <p className="text-purple-100 text-sm">View marks & submit</p>
            </div>
          </Link>
        </div>

        {/* RECENT ACHIEVEMENTS */}
        {achievements.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-8 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Recent Achievements 🏆</h2>
              <Link to="/achievements" className="text-blue-600 hover:text-blue-800 text-sm font-medium">View All →</Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achievements.slice(0, 3).map((ach, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                  <div className="text-3xl">{ach.icon || '🏆'}</div>
                  <div>
                    <p className="font-semibold text-gray-900">{ach.title}</p>
                    <p className="text-sm text-gray-600">{ach.points} points</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RECENT PROJECTS TABLE */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Recent Projects</h2>
          </div>

          {error && (
            <div className="px-6 py-4 bg-red-50 border-b border-red-200 text-red-800">{error}</div>
          )}

          {projects.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <FolderGit2 className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No projects yet</h3>
              <p className="text-gray-500 mb-6">Get started by uploading your first project</p>
              <Link to="/projects/upload" className="btn-primary inline-flex items-center gap-2">
                <Upload size={20} />
                Upload Project
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Updated</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {projects.slice(0, 5).map(project => (
                    <tr key={project._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{project.name}</div>
                        <div className="text-sm text-gray-500">{project.description}</div>
                      </td>

                      <td className="px-6 py-4 capitalize">{project.type}</td>

                      <td className="px-6 py-4">
                        <StatusBadge status={project.status} />
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(project.updatedAt)}
                      </td>

                      <td className="px-6 py-4 text-sm space-x-3">
                        <Link to={`/projects/${project._id}/logs`} className="text-blue-600 hover:text-blue-800">
                          View Logs
                        </Link>

                        {project.previewURL && (
                          <a href={project.previewURL} target="_blank" rel="noreferrer" className="text-green-600 hover:text-green-800">
                            Preview
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {projects.length > 5 && (
            <div className="px-6 py-4 border-t text-center">
              <Link to="/projects" className="text-blue-600 hover:text-blue-800 font-medium">
                View All Projects →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
