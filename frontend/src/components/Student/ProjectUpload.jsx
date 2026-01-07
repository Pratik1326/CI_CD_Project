import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import { 
  Upload, 
  AlertCircle, 
  CheckCircle, 
  FolderGit2, 
  Github, 
  FileText, 
  Tag, 
  X, 
  Info, 
  ArrowLeft,
  ExternalLink
} from 'lucide-react';
import { PROJECT_TYPE_LABELS } from '../../utils/constants';

const ProjectUpload = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'web',
    repoLink: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e. target.value
    });
    setError('');
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Project name is required');
      return false;
    }

    if (formData.name. length < 3) {
      setError('Project name must be at least 3 characters');
      return false;
    }

    if (! formData.description.trim()) {
      setError('Project description is required');
      return false;
    }

    if (!formData.repoLink.trim()) {
      setError('Repository link is required');
      return false;
    }

    if (! isValidUrl(formData.repoLink)) {
      setError('Please provide a valid repository URL (GitHub, GitLab, or Bitbucket)');
      return false;
    }

    return true;
  };

  const isValidUrl = (url) => {
    try {
      const urlObj = new URL(url);
      const validHosts = ['github.com', 'gitlab. com', 'bitbucket. org'];
      return validHosts.some(host => urlObj.hostname. includes(host));
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const projectData = {
        name: formData.name. trim(),
        description: formData.description.trim(),
        type: formData.type,
        repoLink: formData.repoLink.trim()
      };

      const response = await api.projects.createProject(projectData);

      setSuccess('Project created successfully!  🚀 Redirecting to logs...');
      
      if (window.showToast) {
        window.showToast('Project created successfully!', 'success');
      }

      // Backend returns {success, message, project}
      const projectId = response.project?._id || response._id || response.id;

      setTimeout(() => {
        if (projectId) {
          navigate(`/projects/${projectId}/logs`);
        } else {
          navigate('/projects');
        }
      }, 2000);

    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create project. Please try again.';
      setError(errorMessage);
      
      if (window.showToast) {
        window.showToast('Project creation failed', 'error');
      }
      
      console.error('Project creation error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/projects')}
            className="text-blue-600 hover:text-blue-800 font-medium mb-4 flex items-center gap-2 transition-colors"
          >
            <ArrowLeft size={18} />
            Back to Projects
          </button>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Upload size={36} className="text-blue-600" />
            Deploy New Project
          </h1>
          <p className="text-gray-600 mt-2">
            Deploy your application from a Git repository
          </p>
        </div>

        {/* Upload Form */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border-l-4 border-green-500 text-green-800 px-4 py-3 rounded-lg mb-6 flex items-center gap-2 animate-fade-in">
              <CheckCircle size={20} />
              <span>{success}</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-800 px-4 py-3 rounded-lg mb-6 flex items-start gap-2 animate-shake">
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
              <div className="flex-1">{error}</div>
              <button
                onClick={() => setError('')}
                className="text-red-600 hover:text-red-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Project Name */}
            <div>
              <label className="input-label flex items-center gap-2">
                <FolderGit2 size={16} />
                Project Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input-field"
                placeholder="My Awesome Project"
                disabled={loading}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Choose a unique name for your project
              </p>
            </div>

            {/* Project Description */}
            <div>
              <label className="input-label flex items-center gap-2">
                <FileText size={16} />
                Description *
              </label>
              <textarea
                name="description"
                value={formData. description}
                onChange={handleChange}
                className="input-field resize-none"
                rows="4"
                placeholder="Brief description of your project..."
                disabled={loading}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Describe what your project does
              </p>
            </div>

            {/* Project Type */}
            <div>
              <label className="input-label flex items-center gap-2">
                <Tag size={16} />
                Project Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="input-field"
                disabled={loading}
                required
              >
                {Object. entries(PROJECT_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Select the type that best matches your project
              </p>
            </div>

            {/* Repository Link */}
            <div>
              <label className="input-label flex items-center gap-2">
                <Github size={16} />
                Repository Link *
              </label>
              <input
                type="url"
                name="repoLink"
                value={formData.repoLink}
                onChange={handleChange}
                className="input-field"
                placeholder="https://github.com/username/repository"
                disabled={loading}
                required
              />
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <ExternalLink size={12} />
                Provide a public GitHub, GitLab, or Bitbucket repository URL
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4 flex items-start gap-3">
              <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-2">What happens after deployment?</p>
                <ul className="list-disc list-inside space-y-1 text-blue-700">
                  <li>Your repository will be cloned to our servers</li>
                  <li>CI/CD pipeline will automatically start building</li>
                  <li>You'll see real-time logs during the deployment process</li>
                  <li>Dependencies will be installed and tests will run</li>
                  <li>Deployment typically takes 2-5 minutes</li>
                  <li>Once successful, you'll receive a live preview URL</li>
                </ul>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span>Creating Project...</span>
                  </>
                ) : (
                  <>
                    <Upload size={20} />
                    <span>Deploy Project</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="btn-outline px-8"
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Requirements Box */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
            <AlertCircle size={18} />
            Repository Requirements
          </h3>
          <ul className="text-sm text-yellow-800 space-y-1 ml-6 list-disc">
            <li>Repository must be <strong>public</strong> or accessible via provided credentials</li>
            <li>Include a <code className="bg-yellow-100 px-1 py-0.5 rounded">package.json</code>, <code className="bg-yellow-100 px-1 py-0.5 rounded">requirements.txt</code>, or similar dependency file</li>
            <li>Ensure your project has proper build scripts configured</li>
            <li>For web apps, make sure to specify the correct port in your configuration</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProjectUpload;