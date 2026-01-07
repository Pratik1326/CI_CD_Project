import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import StatusBadge from '../Shared/StatusBadge';
import { FolderGit2, Upload, Eye, FileText, ExternalLink, Trash2, RefreshCw, Search, Filter, Calendar, Play, Square, AlertCircle } from 'lucide-react';
import { POLLING_INTERVALS } from '../../utils/constants';

const ProjectList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    loadProjects();
    const interval = setInterval(loadProjects, POLLING_INTERVALS.PROJECT_STATUS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterProjects();
  }, [searchTerm, filterStatus, filterType, sortBy, projects]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await api.projects.getProjects();
      // Backend returns {success, count, projects}
      const projectList = data?.projects || data || [];
      setProjects(Array.isArray(projectList) ? projectList : []);
      setFilteredProjects(Array.isArray(projectList) ? projectList : []);
    } catch (err) {
      setError('Failed to load projects');
      console.error(err);
      setProjects([]);
      setFilteredProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const filterProjects = () => {
    // Ensure projects is an array before spreading
    if (!Array.isArray(projects)) {
      setFilteredProjects([]);
      return;
    }
    let filtered = [...projects];
    if (searchTerm) { // Search filter
      filtered = filtered.filter(project => project.name.toLowerCase().includes(searchTerm.toLowerCase()) || project.description.toLowerCase().includes(searchTerm.toLowerCase()) || project.repoLink?.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (filterStatus !== 'all') { // Status filter
      filtered = filtered.filter(project => project.status === filterStatus);
    }
    if (filterType !== 'all') { // Type filter
      filtered = filtered.filter(project => project.type === filterType);
    }
    filtered.sort((a, b) => { // Sorting
      switch (sortBy) {
        case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest': return new Date(a.createdAt) - new Date(b.createdAt);
        case 'name': return a.name.localeCompare(b.name);
        case 'status': return a.status.localeCompare(b.status);
        default: return 0;
      }
    });
    setFilteredProjects(filtered);
  };

  const handleDelete = async (projectId) => {
    if (! window.confirm('⚠️ Are you sure you want to delete this project?  This action cannot be undone.')) return;
    setActionLoading({ ... actionLoading, [projectId]:  'delete' });
    try {
      await api.projects.deleteProject(projectId);
      setProjects(projects.filter(p => p._id !== projectId));
      if (window.showToast) window.showToast('Project deleted successfully', 'success');
    } catch (err) {
      if (window.showToast) window.showToast(err.response?.data?.message || 'Failed to delete project', 'error');
      console.error(err);
    } finally {
      setActionLoading({ ...actionLoading, [projectId]: null });
    }
  };

  const handleRetry = async (projectId) => {
    setActionLoading({ ...actionLoading, [projectId]: 'retry' });
    try {
      await api.projects.runPipeline(projectId);
      if (window.showToast) window.showToast('Pipeline restarted successfully', 'success');
      await loadProjects();
    } catch (err) {
      if (window.showToast) window.showToast(err.response?.data?.message || 'Failed to restart pipeline', 'error');
      console.error(err);
    } finally {
      setActionLoading({ ...actionLoading, [projectId]: null });
    }
  };

  const handleStop = async (projectId) => {
    if (!window.confirm('Stop this running pipeline?')) return;
    setActionLoading({ ...actionLoading, [projectId]: 'stop' });
    try {
      await api.projects.stopPipeline?.(projectId);
      if (window.showToast) window.showToast('Pipeline stopped', 'info');
      await loadProjects();
    } catch (err) {
      if (window.showToast) window.showToast('Failed to stop pipeline', 'error');
      console.error(err);
    } finally {
      setActionLoading({ ...actionLoading, [projectId]: null });
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterType('all');
    setSortBy('newest');
  };

  const getProjectTypeIcon = (type) => {
    const icons = { web: '🌐', ml: '🤖', script: '⚙️', app: '📱', network: '🔗', api: '🔌', fullstack: '🏗️', static: '📄' };
    return icons[type] || '📦';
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

  if (loading && projects.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading projects..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <FolderGit2 size={32} />
              My Projects
            </h1>
            <p className="text-gray-600 mt-2">Manage and monitor your deployed applications ({projects.length} total)</p>
          </div>
          <Link to="/projects/upload" className="btn-primary flex items-center gap-2">
            <Upload size={20} />
            Upload Project
          </Link>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1"> {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search by name, description, or repo..." className="input-field pl-10" />
              </div>
            </div>
            <div className="lg:w-40"> {/* Status Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field pl-10">
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="running">Running</option>
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
            <div className="lg:w-40"> {/* Type Filter */}
              <select value={filterType} onChange={(e) => setFilterType(e. target.value)} className="input-field">
                <option value="all">All Types</option>
                <option value="web">Web App</option>
                <option value="ml">ML</option>
                <option value="api">API</option>
                <option value="fullstack">Full Stack</option>
                <option value="static">Static</option>
              </select>
            </div>
            <div className="lg:w-40"> {/* Sort */}
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field">
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A-Z</option>
                <option value="status">Status</option>
              </select>
            </div>
            {(searchTerm || filterStatus !== 'all' || filterType !== 'all' || sortBy !== 'newest') && (
              <button onClick={clearFilters} className="btn-outline whitespace-nowrap">Clear Filters</button>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FolderGit2 className="mx-auto text-gray-300 mb-4" size={64} />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              {searchTerm || filterStatus !== 'all' || filterType !== 'all' ?  'No projects found' : 'No projects yet'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || filterStatus !== 'all' || filterType !== 'all' ?  'Try adjusting your search or filters' : 'Get started by uploading your first project'}
            </p>
            {! searchTerm && filterStatus === 'all' && filterType === 'all' && (
              <Link to="/projects/upload" className="btn-primary inline-flex items-center gap-2">
                <Upload size={20} />
                Upload Project
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div key={project._id} className="bg-white rounded-lg shadow hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200">
                <div className="p-6"> {/* Project Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 flex-1">
                      <span className="text-2xl">{getProjectTypeIcon(project. type)}</span>
                      <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{project.name}</h3>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{project.description}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-4"> {/* Project Meta */}
                    <span className="badge badge-info capitalize">{project.type}</span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {formatDate(project.createdAt)}
                    </span>
                  </div>
                  {project.repoLink && ( // Repository Link
                    <a href={project.repoLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1 mb-4 hover:underline">
                      <ExternalLink size={14} />
                      <span className="truncate">{project.repoLink. replace('https://github.com/', '')}</span>
                    </a>
                  )}
                  {project. previewURL && project.status === 'success' && ( // Preview URL
                    <a href={project.previewURL} target="_blank" rel="noopener noreferrer" className="block w-full bg-gradient-to-r from-green-600 to-green-700 text-white rounded py-2 text-center font-medium hover:from-green-700 hover:to-green-800 transition-all">
                      <Eye size={16} className="inline mr-2" />
                      View Live Site 🚀
                    </a>
                  )}
                </div>
                <div className="bg-gray-50 px-4 py-3 flex gap-2"> {/* Actions */}
                  <button onClick={() => navigate(`/projects/${project._id}/logs`)} className="flex-1 btn-outline text-xs py-2 flex items-center justify-center gap-1">
                    <FileText size={14} />
                    Logs
                  </button>
                  {project.status === 'failed' && (
                    <button onClick={() => handleRetry(project._id)} disabled={actionLoading[project._id] === 'retry'} className="flex-1 bg-blue-600 text-white rounded text-xs py-2 flex items-center justify-center gap-1 hover:bg-blue-700 disabled:opacity-50">
                      {actionLoading[project._id] === 'retry' ? <LoadingSpinner size="small" /> : <RefreshCw size={14} />}
                      Retry
                    </button>
                  )}
                  {project.status === 'success' && (
                    <button onClick={() => handleRetry(project._id)} disabled={actionLoading[project._id] === 'retry'} className="flex-1 bg-green-600 text-white rounded text-xs py-2 flex items-center justify-center gap-1 hover:bg-green-700 disabled:opacity-50" title="Re-run this project">
                      {actionLoading[project._id] === 'retry' ? <LoadingSpinner size="small" /> : <Play size={14} />}
                      Re-run
                    </button>
                  )}
                  {project.status === 'running' && (
                    <button onClick={() => handleStop(project._id)} disabled={actionLoading[project._id] === 'stop'} className="flex-1 bg-orange-600 text-white rounded text-xs py-2 flex items-center justify-center gap-1 hover:bg-orange-700 disabled:opacity-50">
                      {actionLoading[project._id] === 'stop' ? <LoadingSpinner size="small" /> : <Square size={14} />}
                      Stop
                    </button>
                  )}
                  <button onClick={() => handleDelete(project._id)} disabled={actionLoading[project._id] === 'delete'} className="bg-red-600 text-white rounded text-xs py-2 px-3 hover:bg-red-700 disabled:opacity-50">
                    {actionLoading[project._id] === 'delete' ? <LoadingSpinner size="small" /> : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Count */}
        {filteredProjects.length > 0 && (
          <div className="mt-6 text-center text-gray-600">
            Showing <strong>{filteredProjects.length}</strong> of <strong>{projects.length}</strong> projects
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectList;