import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import StatusBadge from '../Shared/StatusBadge';
import { 
  Users, 
  FolderGit2, 
  Search,
  Filter,
  Eye,
  ExternalLink,
  Calendar,
  TrendingUp,
  Award,
  Download
} from 'lucide-react';

const StudentProjects = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterStudent, setFilterStudent] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterProjects();
  }, [searchTerm, filterStatus, filterStudent, projects]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load projects - use getAllProjects for staff/admin
      const projectsData = await api.projects.getAllProjects();
      const projectsList = projectsData?.projects || [];

      // Load users
      const usersData = await api.auth.getAllUsers();
      const usersList = usersData?.users || [];

      setProjects(projectsList);
      const studentsList = usersList.filter(u => u.role === 'student');
      setStudents(studentsList);
      setFilteredProjects(projectsList);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterProjects = () => {
    let filtered = [...projects];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.name?. toLowerCase().includes(searchTerm. toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.student?.name?. toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(project => project.status === filterStatus);
    }

    // Student filter
    if (filterStudent !== 'all') {
      filtered = filtered.filter(project => {
        const studentId = project.student?._id || project.student;
        return studentId === filterStudent;
      });
    }

    setFilteredProjects(filtered);
  };

  const getStudentName = (studentData) => {
    if (typeof studentData === 'object' && studentData?.name) {
      return studentData.name;
    }
    const student = students.find(s => s._id === studentData);
    return student?.name || 'Unknown';
  };

  const getStudentStats = (studentData) => {
    const studentId = studentData?._id || studentData;
    const studentProjects = projects.filter(p => {
      const pStudentId = p.student?._id || p.student;
      return pStudentId === studentId;
    });
    
    const total = studentProjects. length;
    const success = studentProjects.filter(p => p.status === 'success').length;
    const successRate = total > 0 ? Math.round((success / total) * 100) : 0;

    return { total, success, successRate };
  };

  const exportToCSV = () => {
    const headers = ['Student Name', 'Project Name', 'Type', 'Status', 'Created Date'];
    const rows = filteredProjects.map(p => [
      getStudentName(p.student),
      p.name,
      p.type,
      p. status,
      new Date(p.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type:  'text/csv' });
    const url = window. URL.createObjectURL(blob);
    const a = document. createElement('a');
    a.href = url;
    a. download = `student-projects-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="large" text="Loading student projects..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Users size={32} className="text-blue-600" />
                Student Projects
              </h1>
              <p className="text-gray-600 mt-2">
                Monitor and review all student project submissions
              </p>
            </div>
            <button
              onClick={exportToCSV}
              className="btn-outline flex items-center gap-2"
              disabled={filteredProjects.length === 0}
            >
              <Download size={20} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500">
            <p className="text-sm text-gray-600 mb-1">Total Projects</p>
            <p className="text-2xl font-bold text-gray-900">{filteredProjects.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
            <p className="text-sm text-gray-600 mb-1">Successful</p>
            <p className="text-2xl font-bold text-green-600">
              {filteredProjects.filter(p => p.status === 'success').length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-red-500">
            <p className="text-sm text-gray-600 mb-1">Failed</p>
            <p className="text-2xl font-bold text-red-600">
              {filteredProjects.filter(p => p.status === 'failed').length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-purple-500">
            <p className="text-sm text-gray-600 mb-1">Active Students</p>
            <p className="text-2xl font-bold text-purple-600">
              {new Set(filteredProjects.map(p => p.student?._id || p.student)).size}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="grid grid-cols-1 md: grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search projects or students..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="running">Running</option>
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>

            {/* Student Filter */}
            <div>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <select
                  value={filterStudent}
                  onChange={(e) => setFilterStudent(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus: ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Students</option>
                  {students.map(student => (
                    <option key={student._id} value={student._id}>
                      {student.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Active Filters Display */}
          {(searchTerm || filterStatus !== 'all' || filterStudent !== 'all') && (
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">Active filters:</span>
              {searchTerm && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  Search: "{searchTerm}"
                </span>
              )}
              {filterStatus !== 'all' && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  Status: {filterStatus}
                </span>
              )}
              {filterStudent !== 'all' && (
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                  Student: {getStudentName(filterStudent)}
                </span>
              )}
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('all');
                  setFilterStudent('all');
                }}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Projects Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {filteredProjects.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <FolderGit2 className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {searchTerm || filterStatus !== 'all' || filterStudent !== 'all'
                  ?  'No projects match your filters'
                  : 'No student projects yet'}
              </h3>
              <p className="text-gray-500">
                {searchTerm || filterStatus !== 'all' || filterStudent !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Projects will appear here once students start uploading'}
              </p>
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
                      Project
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredProjects. map((project) => {
                    const studentStats = getStudentStats(project. student);
                    const studentName = getStudentName(project. student);
                    const studentEmail = project.student?.email || 'N/A';

                    return (
                      <tr key={project._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {studentName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {studentEmail}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {studentStats.total} projects • {studentStats.successRate}% success
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{project.name}</div>
                          <div className="text-sm text-gray-500 line-clamp-1">{project.description}</div>
                          {project.repoLink && (
                            <a
                              href={project.repoLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink size={12} />
                              Repository
                            </a>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="badge badge-info capitalize">{project.type}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={project.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 flex items-center gap-1">
                            <Calendar size={14} />
                            {new Date(project.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(project.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => navigate(`/teacher/projects/${project._id}/logs`)}
                              className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                            >
                              <Eye size={16} />
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Results Count */}
        {filteredProjects.length > 0 && (
          <div className="mt-6 text-center text-gray-600">
            Showing {filteredProjects.length} of {projects.length} projects
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentProjects;