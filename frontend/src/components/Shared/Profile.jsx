import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Calendar, Award, Package, TrendingUp, Activity } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import StatusBadge from './StatusBadge';
import api from '../../config/api';

const Profile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    loadProfileData();
  }, [user]);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      
      if (user.role === 'student') {
        // Load student-specific data
        const [projectsRes, achievementsRes] = await Promise.all([
          api.projects.getProjects(),
          api.achievements.getUserAchievements()
        ]);
        
        setProjects(projectsRes.projects || projectsRes || []);
        setAchievements(achievementsRes.achievements || achievementsRes || []);
        
        // Calculate stats
        const successCount = (projectsRes.projects || projectsRes || []).filter(p => p.status === 'success').length;
        setStats({
          totalProjects: (projectsRes.projects || projectsRes || []).length,
          successfulProjects: successCount,
          totalAchievements: (achievementsRes.achievements || achievementsRes || []).length,
          successRate: (projectsRes.projects || projectsRes || []).length > 0
            ? Math.round((successCount / (projectsRes.projects || projectsRes || []).length) * 100)
            : 0
        });
      } else {
        // For staff/admin, show basic profile
        setStats({
          role: user.role,
          joinedDate: user.createdAt || 'N/A'
        });
      }
    } catch (err) {
      console.error('Error loading profile data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading profile..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{user.name}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-2">
                  <Mail size={18} />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User size={18} />
                  <span className="capitalize font-semibold">{user.role}</span>
                </div>
                {user.createdAt && (
                  <div className="flex items-center gap-2">
                    <Calendar size={18} />
                    <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Student Statistics */}
        {user.role === 'student' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-3">
                <Package className="text-blue-500" size={28} />
                <span className="text-3xl font-bold text-gray-800">{stats.totalProjects}</span>
              </div>
              <p className="text-gray-600 font-medium">Total Projects</p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-3">
                <TrendingUp className="text-green-500" size={28} />
                <span className="text-3xl font-bold text-gray-800">{stats.successfulProjects}</span>
              </div>
              <p className="text-gray-600 font-medium">Successful Builds</p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-3">
                <Award className="text-purple-500" size={28} />
                <span className="text-3xl font-bold text-gray-800">{stats.totalAchievements}</span>
              </div>
              <p className="text-gray-600 font-medium">Achievements</p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-3">
                <Activity className="text-orange-500" size={28} />
                <span className="text-3xl font-bold text-gray-800">{stats.successRate}%</span>
              </div>
              <p className="text-gray-600 font-medium">Success Rate</p>
            </div>
          </div>
        )}

        {/* Recent Projects (Student Only) */}
        {user.role === 'student' && projects.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Package className="text-blue-500" />
              Recent Projects
            </h2>
            <div className="space-y-4">
              {projects.slice(0, 5).map(project => (
                <div key={project._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{project.name}</h3>
                    <p className="text-sm text-gray-600">{project.description || 'No description'}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={project.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Achievements (Student Only) */}
        {user.role === 'student' && achievements.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Award className="text-purple-500" />
              Recent Achievements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements.slice(0, 6).map(achievement => (
                <div
                  key={achievement._id}
                  className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border-2 border-purple-200"
                >
                  <div className="text-4xl mb-2">{achievement.badge?.icon || '🏆'}</div>
                  <h3 className="font-bold text-gray-800">{achievement.badge?.name || 'Achievement'}</h3>
                  <p className="text-sm text-gray-600 mt-1">{achievement.badge?.description || ''}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Earned {new Date(achievement.earnedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Staff/Admin Info */}
        {(user.role === 'staff' || user.role === 'admin') && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Profile Information</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <User className="text-blue-500" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Role</p>
                  <p className="font-semibold text-gray-800 capitalize">{user.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Mail className="text-purple-500" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold text-gray-800">{user.email}</p>
                </div>
              </div>
              {user.createdAt && (
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Calendar className="text-green-500" size={24} />
                  <div>
                    <p className="text-sm text-gray-600">Member Since</p>
                    <p className="font-semibold text-gray-800">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
