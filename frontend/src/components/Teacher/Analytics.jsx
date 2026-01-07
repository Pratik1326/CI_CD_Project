import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import { BarChart3, TrendingUp, Users, Award, Target, Activity } from 'lucide-react';

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalStudents: 0,
    successRate: 0,
    averageProjectsPerStudent: 0,
    topPerformers: [],
    projectTypeDistribution: {},
    recentActivity: []
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [projectsResponse, usersResponse, achievementsResponse] = await Promise.all([
        api.projects.getAllProjects(),
        api.auth.getAllUsers(),
        api.achievements.getAllAchievements().catch(() => ({ achievements: [] }))
      ]);

      const projects = projectsResponse.projects || projectsResponse || [];
      const users = usersResponse.users || usersResponse || [];
      const achievements = achievementsResponse.achievements || achievementsResponse || [];

      const students = users.filter(u => u.role === 'student');
      const successful = projects.filter(p => p.status === 'success');
      const successRate = projects.length > 0 ? Math.round((successful.length / projects.length) * 100) : 0;

      // Project type distribution
      const typeDistribution = {};
      projects.forEach(p => {
        const type = p.type || 'unknown';
        typeDistribution[type] = (typeDistribution[type] || 0) + 1;
      });

      // Top performers
      const studentStats = students.map(student => {
        const studentProjects = projects.filter(p => 
          (p.student?._id || p.student) === student._id
        );
        const studentAchievements = achievements.filter(a => 
          (a.student?._id || a.student) === student._id
        );
        const totalPoints = studentAchievements.reduce((sum, a) => sum + (a.points || 0), 0);

        return {
          ...student,
          projectCount: studentProjects.length,
          totalPoints,
          achievements: studentAchievements.length
        };
      }).sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 5);

      setStats({
        totalProjects: projects.length,
        totalStudents: students.length,
        successRate,
        averageProjectsPerStudent: students.length > 0 ? (projects.length / students.length).toFixed(1) : 0,
        topPerformers: studentStats,
        projectTypeDistribution: typeDistribution,
        recentActivity: projects.slice(0, 10)
      });
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading analytics..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BarChart3 className="text-purple-600" size={36} />
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Comprehensive insights and performance metrics
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Projects</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalProjects}</p>
              </div>
              <Target className="text-blue-500" size={40} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Success Rate</p>
                <p className="text-3xl font-bold text-gray-900">{stats.successRate}%</p>
              </div>
              <TrendingUp className="text-green-500" size={40} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Students</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalStudents}</p>
              </div>
              <Users className="text-purple-500" size={40} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Avg Projects/Student</p>
                <p className="text-3xl font-bold text-gray-900">{stats.averageProjectsPerStudent}</p>
              </div>
              <Activity className="text-yellow-500" size={40} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performers */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="text-yellow-500" />
              Top Performers
            </h2>
            <div className="space-y-4">
              {stats.topPerformers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No student data yet</p>
              ) : (
                stats.topPerformers.map((student, index) => (
                  <div key={student._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                        index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{student.name}</p>
                        <p className="text-sm text-gray-600">{student.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-purple-600">{student.totalPoints} pts</p>
                      <p className="text-sm text-gray-600">{student.projectCount} projects</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Project Type Distribution */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="text-blue-500" />
              Project Type Distribution
            </h2>
            <div className="space-y-4">
              {Object.keys(stats.projectTypeDistribution).length === 0 ? (
                <p className="text-gray-500 text-center py-8">No project data yet</p>
              ) : (
                Object.entries(stats.projectTypeDistribution).map(([type, count]) => {
                  const percentage = Math.round((count / stats.totalProjects) * 100);
                  const typeColors = {
                    web: 'bg-blue-500',
                    ml: 'bg-purple-500',
                    script: 'bg-green-500',
                    app: 'bg-yellow-500',
                    network: 'bg-red-500'
                  };
                  const typeIcons = {
                    web: '🌐',
                    ml: '🤖',
                    script: '⚙️',
                    app: '📱',
                    network: '🔗'
                  };

                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                          <span>{typeIcons[type] || '📦'}</span>
                          {type.toUpperCase()}
                        </span>
                        <span className="text-sm text-gray-600">{count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`${typeColors[type] || 'bg-gray-500'} h-2 rounded-full transition-all duration-300`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
