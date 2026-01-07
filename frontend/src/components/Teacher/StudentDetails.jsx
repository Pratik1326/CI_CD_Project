import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import StatusBadge from '../Shared/StatusBadge';
import { ArrowLeft, User, Mail, Award, FolderGit2, Calendar, ExternalLink } from 'lucide-react';

const StudentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [student, setStudent] = useState(null);
  const [projects, setProjects] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStudentData();
  }, [id]);

  const loadStudentData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load student info, projects, and achievements in parallel
      const [studentResponse, projectsResponse, achievementsResponse] = await Promise.all([
        api.auth.getUserById(id),
        api.projects.getAllProjects(),
        api.achievements.getUserAchievements(id)
      ]);
      
      const studentData = studentResponse.user || studentResponse;
      const allProjects = projectsResponse.projects || projectsResponse || [];
      const studentProjects = allProjects.filter(p => p.student?._id === id || p.student === id);
      const achievementsData = achievementsResponse.achievements || achievementsResponse || [];
      const statsData = achievementsResponse.stats || null;

      setStudent(studentData);
      setProjects(studentProjects);
      setAchievements(achievementsData);
      setStats(statsData);

    } catch (err) {
      console.error('Error loading student data:', err);
      setError('Failed to load student details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="large" text="Loading student details..." />
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {error || 'Student Not Found'}
          </h2>
          <button 
            onClick={() => navigate('/teacher/students')} 
            className="btn-primary"
          >
            <ArrowLeft size={18} className="inline mr-2" />
            Back to Students
          </button>
        </div>
      </div>
    );
  }

  const successfulProjects = projects.filter(p => p.status === 'success');
  const failedProjects = projects.filter(p => p.status === 'failed');
  const runningProjects = projects.filter(p => p.status === 'running');

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm: px-6 lg:px-8">
        
        {/* Back Button */}
        <button 
          onClick={() => navigate('/teacher/students')} 
          className="text-blue-600 hover:text-blue-800 font-medium mb-6 flex items-center gap-2 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Students
        </button>

        {/* Student Info Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {student. name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{student.name}</h1>
              <p className="text-gray-600 flex items-center gap-2 mb-1">
                <Mail size={16} />
                {student.email}
              </p>
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <Calendar size={14} />
                Member since {new Date(student.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div>
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                <User size={16} className="mr-2" />
                {student.role || 'Student'}
              </span>
            </div>
          </div>
          
          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded-lg">
              <FolderGit2 className="text-blue-600 mb-2" size={28} />
              <p className="text-sm text-gray-600 font-medium">Total Projects</p>
              <p className="text-3xl font-bold text-blue-600">{projects.length}</p>
            </div>
            
            <div className="bg-green-50 border-2 border-green-200 p-4 rounded-lg">
              <Award className="text-green-600 mb-2" size={28} />
              <p className="text-sm text-gray-600 font-medium">Achievements</p>
              <p className="text-3xl font-bold text-green-600">{achievements. length}</p>
              {stats && (
                <p className="text-xs text-gray-500 mt-1">Level {stats.level} • {stats.totalPoints} pts</p>
              )}
            </div>
            
            <div className="bg-purple-50 border-2 border-purple-200 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">✅</span>
                <span className="text-xs font-semibold text-purple-600">SUCCESS</span>
              </div>
              <p className="text-sm text-gray-600 font-medium">Successful</p>
              <p className="text-3xl font-bold text-purple-600">{successfulProjects.length}</p>
            </div>
            
            <div className="bg-orange-50 border-2 border-orange-200 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">📊</span>
                <span className="text-xs font-semibold text-orange-600">RATE</span>
              </div>
              <p className="text-sm text-gray-600 font-medium">Success Rate</p>
              <p className="text-3xl font-bold text-orange-600">
                {projects.length > 0 ? Math.round((successfulProjects.length / projects.length) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>

        {/* Recent Achievements */}
        {achievements.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Award size={24} className="text-yellow-500" />
              Recent Achievements
            </h2>
            <div className="grid grid-cols-1 md: grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements. slice(0, 6).map(achievement => (
                <div 
                  key={achievement._id} 
                  className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{achievement.icon || '🏆'}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                      <p className="text-xs text-gray-600 mt-1">{achievement. description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs font-semibold text-blue-600">
                          +{achievement.points} pts
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          achievement.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800' :
                          achievement.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                          achievement.rarity === 'rare' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {achievement.rarity}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects List */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <FolderGit2 size={24} className="text-blue-500" />
              Projects ({projects.length})
            </h2>
            
            {projects.length > 0 && (
              <div className="flex gap-2 text-xs">
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded">
                  ✅ {successfulProjects.length} Success
                </span>
                <span className="px-2 py-1 bg-red-100 text-red-800 rounded">
                  ❌ {failedProjects.length} Failed
                </span>
                {runningProjects.length > 0 && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    🔄 {runningProjects. length} Running
                  </span>
                )}
              </div>
            )}
          </div>

          {projects.length === 0 ?  (
            <div className="text-center py-12">
              <FolderGit2 size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No projects yet</p>
              <p className="text-gray-400 text-sm">This student hasn't uploaded any projects</p>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map(project => (
                <div 
                  key={project._id} 
                  className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer"
                  onClick={() => navigate(`/teacher/projects/${project._id}/logs`)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{project.name}</h3>
                        <StatusBadge status={project.status} />
                        <span className="badge badge-info text-xs">{project.type}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{project. description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {new Date(project.createdAt).toLocaleDateString()}
                        </span>
                        {project.repoLink && (
                          <a 
                            href={project. repoLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink size={12} />
                            Repository
                          </a>
                        )}
                      </div>
                    </div>
                    <button 
                      className="btn-outline text-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/teacher/projects/${project._id}/logs`);
                      }}
                    >
                      View Logs
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default StudentDetails;