import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import StatusBadge from '../Shared/StatusBadge';
import { Users, FolderGit2, TrendingUp, CheckCircle, XCircle, Clock, Award, BarChart3, Eye, Activity, AlertCircle, Trophy } from 'lucide-react';
import { POLLING_INTERVALS } from '../../utils/constants';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ totalProjects: 0, totalStudents: 0, successRate: 0, pendingReview: 0, failedProjects: 0, activeStudents: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, POLLING_INTERVALS.DASHBOARD);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [projectsData, usersData] = await Promise.all([
        api.projects.getAllProjects ?  api.projects.getAllProjects() : api.projects.getProjects(),
        api.auth.getAllUsers()
      ]);
      setProjects(projectsData?. projects || projectsData || []);
      const studentsList = (usersData?.users || usersData || []).filter(u => u.role === 'student');
      setStudents(studentsList);
      calculateStats(projectsData?. projects || projectsData || [], studentsList);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (projectList, studentList) => {
    const total = projectList. length;
    const success = projectList.filter(p => p. status === 'success').length;
    const pending = projectList.filter(p => ['queued', 'cloning', 'building', 'deploying', 'pending', 'running'].includes(p.status)).length;
    const failed = projectList.filter(p => p.status === 'failed').length;
    const successRate = total > 0 ? Math.round((success / total) * 100) : 0;
    const activeStudents = studentList.filter(s => 
      projectList.some(p => 
        (p.student?._id === s._id) || 
        (p.student === s._id) || 
        (p.userId === s._id) || 
        (p.user?._id === s._id)
      )
    ).length;
    setStats({ totalProjects: total, totalStudents: studentList.length, successRate, pendingReview: pending, failedProjects: failed, activeStudents });
  };

  const getStudentProjectCount = (studentId) => {
    return projects.filter(p => 
      (p.student?._id === studentId) || 
      (p.student === studentId) || 
      (p.userId === studentId) || 
      (p.user?._id === studentId)
    ).length;
  };

  const getStudentSuccessRate = (studentId) => {
    const studentProjects = projects.filter(p => 
      (p.student?._id === studentId) || 
      (p.student === studentId) || 
      (p.userId === studentId) || 
      (p.user?._id === studentId)
    );
    if (studentProjects.length === 0) return 0;
    const success = studentProjects.filter(p => p.status === 'success').length;
    return Math. round((success / studentProjects. length) * 100);
  };

  const getStudentPoints = (studentId) => { // Calculate total points (could be from achievements API)
    const projectCount = getStudentProjectCount(studentId);
    const successRate = getStudentSuccessRate(studentId);
    return projectCount * 10 + successRate;
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const getProjectTypeIcon = (type) => {
    const icons = { web: '🌐', ml: '🤖', script: '⚙️', app: '📱', network: '🔗', api: '🔌', fullstack: '🏗️', static: '📄' };
    return icons[type] || '📦';
  };

  if (loading && projects.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8"> {/* Header */}
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            Teacher Dashboard 👨‍🏫
          </h1>
          <p className="text-gray-600 mt-2">Monitor student projects and track their progress</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8"> {/* Stats Grid */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500"> {/* Total Students */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Students</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalStudents}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="text-blue-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500"> {/* Active Students */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Students</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activeStudents}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Activity className="text-green-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500"> {/* Total Projects */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Projects</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalProjects}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <FolderGit2 className="text-purple-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-teal-500"> {/* Success Rate */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Success Rate</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.successRate}%</p>
              </div>
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <TrendingUp className="text-teal-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500"> {/* Pending Review */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingReview}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="text-yellow-600" size={24} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500"> {/* Failed Projects */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.failedProjects}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="text-red-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6"> {/* Quick Actions */}
          <Link to="/teacher/students" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Users size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg">View All Student Projects</h3>
                <p className="text-blue-100 text-sm">Monitor and review student submissions</p>
              </div>
            </div>
            <Eye size={24} />
          </Link>
          
          <Link to="/teacher/evaluations" className="bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-all duration-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Award size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg">Manage Evaluations</h3>
                <p className="text-green-100 text-sm">Create evaluations and assign marks</p>
              </div>
            </div>
            <Eye size={24} />
          </Link>
        </div>

        {error && ( // Error Message
          <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow mb-8"> {/* Recent Projects */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Recent Student Projects</h2>
          </div>
          {projects.length === 0 ?  (
            <div className="px-6 py-12 text-center">
              <FolderGit2 className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No projects yet</h3>
              <p className="text-gray-500">Student projects will appear here once they start uploading</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {projects.slice(0, 10).map((project) => (
                    <tr key={project._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{project.student?.name || project.user?.name || 'Unknown'}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">{project.student?.email || project.user?.email || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{getProjectTypeIcon(project.type)}</span>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{project.name}</div>
                            <div className="text-sm text-gray-500 line-clamp-1">{project.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="badge badge-info capitalize">{project.type}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={project.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(project.createdAt)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                        <Link to={`/teacher/projects/${project._id}/logs`} className="text-blue-600 hover:text-blue-800 font-medium">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {projects.length > 10 && (
            <div className="px-6 py-4 border-t border-gray-200 text-center">
              <Link to="/teacher/students" className="text-blue-600 hover:text-blue-800 font-medium">View All Projects →</Link>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow"> {/* Top Students */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Trophy className="text-yellow-500" size={24} />
              Top Performing Students
            </h2>
          </div>
          {students.length === 0 ?  (
            <div className="px-6 py-12 text-center">
              <Users className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No students yet</h3>
              <p className="text-gray-500">Student data will appear here once they register</p>
            </div>
          ) : (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.sort((a, b) => getStudentPoints(b._id) - getStudentPoints(a._id)).slice(0, 6).map((student, index) => {
                  const projectCount = getStudentProjectCount(student._id);
                  const successRate = getStudentSuccessRate(student._id);
                  return (
                    <Link key={student._id} to={`/teacher/students/${student._id}`} className="bg-gradient-to-br from-gray-50 to-gray-100 hover:from-blue-50 hover:to-purple-50 rounded-lg p-4 border-2 border-gray-200 hover:border-blue-300 transition-all">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{student.name}</h3>
                          <p className="text-xs text-gray-500 truncate">{student.email}</p>
                        </div>
                        {index < 3 && <span className="text-2xl">{index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}</span>}
                      </div>
                      <div className="flex items-center justify-between text-sm mt-3">
                        <span className="text-gray-600 font-medium">{projectCount} projects</span>
                        <span className={`font-bold ${successRate >= 80 ? 'text-green-600' : successRate >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>{successRate}% ✓</span>
                      </div>
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div className={`h-2 rounded-full transition-all ${successRate >= 80 ? 'bg-green-500' : successRate >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${successRate}%` }}></div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;