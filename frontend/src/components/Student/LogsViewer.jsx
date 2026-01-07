import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import StatusBadge from '../Shared/StatusBadge';
import { 
  FileText, 
  RefreshCw, 
  Download,
  Terminal,
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ExternalLink,
  Clock,
  Code,
  Activity,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { POLLING_INTERVALS } from '../../utils/constants';

const LogsViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const logsEndRef = useRef(null);

  const [project, setProject] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [polling, setPolling] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [filterLevel, setFilterLevel] = useState('all');
  const [showNotebookPreview, setShowNotebookPreview] = useState(false);
  const [notebookHtml, setNotebookHtml] = useState('');
  const [notebookLoading, setNotebookLoading] = useState(false);
  const [notebookName, setNotebookName] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    verdict: 'good',
    categories: [],
    comment: ''
  });
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);

  useEffect(() => {
    if (!id || id === 'undefined') {
      setError('Invalid project ID');
      setLoading(false);
      setTimeout(() => navigate('/projects'), 2000);
      return;
    }
    loadProjectAndLogs();
  }, [id, navigate]);

  useEffect(() => {
    let interval;
    
    // Poll when project is in active pipeline stages
    if (project?.status === 'queued' || project?.status === 'cloning' || 
        project?.status === 'building' || project?.status === 'deploying' ||
        project?.status === 'running' || project?.status === 'pending') {
      setPolling(true);
      interval = setInterval(() => {
        loadProjectAndLogs(true);
      }, POLLING_INTERVALS.LOGS || 3000);
    } else {
      setPolling(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [project?.status]);

  useEffect(() => {
    if (autoScroll) {
      scrollToBottom();
    }
  }, [logs, autoScroll]);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadProjectAndLogs = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      const [projectData, logsData] = await Promise.all([
        api.projects.getProjectById(id),
        api.projects.getLogs(id)
      ]);

      // Backend may return {project} or project directly
      const project = projectData?.project || projectData;
      setProject(project);
      
      // Backend returns {logs: string} - parse it or use as array
      const logsArray = logsData?.logs 
        ? (typeof logsData.logs === 'string' ? logsData.logs.split('\n').filter(l => l.trim()) : logsData.logs)
        : (Array.isArray(logsData) ? logsData : []);
      setLogs(logsArray);

      // Load feedback if available
      if (!silent) {
        loadFeedback();
      }
    } catch (err) {
      setError('Failed to load project logs');
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleRetry = async () => {
    try {
      await api.projects.runPipeline(id);
      if (window.showToast) {
        window.showToast('Pipeline restarted successfully', 'success');
      } else {
        alert('Pipeline restarted successfully');
      }
      loadProjectAndLogs();
    } catch (err) {
      if (window.showToast) {
        window.showToast('Failed to restart pipeline', 'error');
      } else {
        alert('Failed to restart pipeline');
      }
      console.error(err);
    }
  };

  const loadNotebookPreview = async () => {
    if (showNotebookPreview && notebookHtml) {
      // Already loaded, just toggle display
      setShowNotebookPreview(false);
      return;
    }

    setNotebookLoading(true);
    try {
      const response = await api.projects.getNotebookPreview(id);
      if (response.success) {
        setNotebookHtml(response.html);
        setNotebookName(response.notebookName);
        setShowNotebookPreview(true);
        if (window.showToast) {
          window.showToast('Notebook loaded successfully', 'success');
        }
      } else {
        if (window.showToast) {
          window.showToast(response.message || 'Failed to load notebook', 'error');
        } else {
          alert(response.message || 'Failed to load notebook');
        }
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to load notebook preview';
      if (window.showToast) {
        window.showToast(errorMsg, 'error');
      } else {
        alert(errorMsg);
      }
      console.error(err);
    } finally {
      setNotebookLoading(false);
    }
  };

  const loadFeedback = async () => {
    try {
      const response = await api.projects.getFeedback(id);
      if (response.success && response.feedback) {
        setFeedback(response.feedback);
      }
    } catch (err) {
      // No feedback yet, that's fine
      console.log('No feedback available');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackForm.comment.trim()) {
      alert('Please provide a comment');
      return;
    }

    setFeedbackSubmitting(true);
    try {
      const response = await api.projects.addFeedback(id, feedbackForm);
      if (response.success) {
        setFeedback(response.feedback);
        if (window.showToast) {
          window.showToast('Feedback submitted successfully', 'success');
        } else {
          alert('Feedback submitted successfully');
        }
        // Reset form
        setFeedbackForm({
          verdict: 'good',
          categories: [],
          comment: ''
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to submit feedback';
      if (window.showToast) {
        window.showToast(errorMsg, 'error');
      } else {
        alert(errorMsg);
      }
      console.error(err);
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const handleCategoryToggle = (category) => {
    setFeedbackForm(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const downloadLogs = () => {
    const logsText = logs.map((log, i) => {
      const logMessage = typeof log === 'string' ? log : log.message || JSON.stringify(log);
      return `[${i + 1}] ${logMessage}`;
    }).join('\n');
    const blob = new Blob([logsText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name}-logs-${new Date().toISOString()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
    if (window.showToast) {
      window.showToast('Logs downloaded successfully', 'success');
    }
  };

  const getLogLineClass = (logText) => {
    const text = logText.toLowerCase();
    if (text.includes('error') || text.includes('failed') || text.includes('✗')) {
      return 'bg-red-50 border-l-4 border-red-500 text-red-900 px-4 py-2';
    }
    if (text.includes('warning') || text.includes('warn')) {
      return 'bg-yellow-50 border-l-4 border-yellow-500 text-yellow-900 px-4 py-2';
    }
    if (text.includes('success') || text.includes('✓') || text.includes('complete')) {
      return 'bg-green-50 border-l-4 border-green-500 text-green-900 px-4 py-2';
    }
    if (text.includes('info') || text.includes('starting')) {
      return 'bg-blue-50 border-l-4 border-blue-500 text-blue-900 px-4 py-2';
    }
    return 'bg-gray-50 border-l-4 border-gray-300 text-gray-800 px-4 py-2';
  };

  const getLogIcon = (logText) => {
    const text = logText.toLowerCase();
    if (text.includes('error') || text.includes('failed')) return <XCircle size={14} className="text-red-600" />;
    if (text.includes('warning')) return <AlertCircle size={14} className="text-yellow-600" />;
    if (text.includes('success') || text.includes('✓')) return <CheckCircle size={14} className="text-green-600" />;
    return <Activity size={14} className="text-gray-500" />;
  };

  const getFilteredLogs = () => {
    if (filterLevel === 'all') return logs;
    return logs.filter(log => {
      const text = (typeof log === 'string' ? log : log.message || '').toLowerCase();
      if (filterLevel === 'error') return text.includes('error') || text.includes('failed');
      if (filterLevel === 'warning') return text.includes('warning') || text.includes('warn');
      if (filterLevel === 'success') return text.includes('success') || text.includes('✓');
      return true;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading logs..." />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Project</h2>
          <p className="text-gray-600 mb-6">{error || 'Project not found'}</p>
          <button onClick={() => navigate('/projects')} className="btn-primary">
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const filteredLogs = getFilteredLogs();

  return (
    <div className={`min-h-screen bg-gray-50 py-8 ${fullscreen ? 'fixed inset-0 z-50 py-4' : ''}`}>
      <div className={`${fullscreen ? 'h-full' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8 ${fullscreen ? 'flex flex-col' : ''}`}>
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/projects')}
            className="text-blue-600 hover:text-blue-800 font-medium mb-4 flex items-center gap-2 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Projects
          </button>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                  <StatusBadge status={project.status} />
                  {polling && (
                    <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                      <RefreshCw size={12} className="animate-spin" />
                      Auto-refreshing
                    </span>
                  )}
                </div>
                <p className="text-gray-600 mb-3">{project.description}</p>
                <div className="flex items-center gap-4 flex-wrap text-sm text-gray-500">
                  <span className="badge badge-info capitalize flex items-center gap-1">
                    <Code size={12} />
                    {project.type}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    Created: {new Date(project.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {/* Notebook Preview Button for ML Notebooks */}
                {project.type === 'ml-notebook' && project.status === 'success' && (
                  <button
                    onClick={loadNotebookPreview}
                    disabled={notebookLoading}
                    className="btn-success flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    {notebookLoading ? (
                      <>
                        <RefreshCw size={18} className="animate-spin" />
                        Loading Preview...
                      </>
                    ) : showNotebookPreview ? (
                      <>
                        <Minimize2 size={18} />
                        Hide Notebook Preview
                      </>
                    ) : (
                      <>
                        <FileText size={18} />
                        View Notebook Preview
                      </>
                    )}
                  </button>
                )}

                {/* Regular Preview for non-ML projects */}
                {project.previewURL && project.status === 'success' && project.type !== 'ml-notebook' && (
                  <a
                    href={project.previewURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-success flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <ExternalLink size={18} />
                    View Live Site
                  </a>
                )}

                {project.repoLink && (
                  <a
                    href={project.repoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <ExternalLink size={18} />
                    Repository
                  </a>
                )}

                {/* Show retry for failed projects OR for teachers/admins on any completed project */}
                {(project.status === 'failed' || 
                  (user?.role === 'staff' && (project.status === 'success' || project.status === 'failed'))) && (
                  <button
                    onClick={handleRetry}
                    className="btn-primary flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={18} />
                    {project.status === 'failed' ? 'Retry Build' : 'Re-run Project'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Notebook Preview Display */}
        {showNotebookPreview && notebookHtml && (
          <div className="bg-white rounded-lg shadow-lg mb-4 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText size={24} />
                  <div>
                    <h2 className="font-bold text-lg">Notebook Preview (Read-only)</h2>
                    <p className="text-sm text-purple-100">{notebookName}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowNotebookPreview(false)}
                  className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
                  title="Close Preview"
                >
                  <XCircle size={20} />
                </button>
              </div>
            </div>
            <div className="p-4 bg-yellow-50 border-b border-yellow-200">
              <div className="flex items-center gap-2 text-sm text-yellow-800">
                <AlertCircle size={16} />
                <span>
                  <strong>Read-only preview:</strong> This notebook cannot be executed, edited, or downloaded from here. 
                  Clone the repository to run it locally.
                </span>
              </div>
            </div>
            <div className="overflow-auto" style={{ maxHeight: '70vh' }}>
              <iframe
                srcDoc={notebookHtml}
                title="Notebook Preview"
                sandbox="allow-same-origin"
                className="w-full border-0"
                style={{ minHeight: '60vh', height: '100%' }}
              />
            </div>
          </div>
        )}

        {/* Logs Controls */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Terminal size={20} />
                Build Logs
              </h2>
              {logs.length > 0 && (
                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {filteredLogs.length} / {logs.length} lines
                </span>
              )}
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="all">All Logs</option>
                <option value="error">Errors Only</option>
                <option value="warning">Warnings Only</option>
                <option value="success">Success Only</option>
              </select>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer bg-gray-100 px-3 py-1 rounded hover:bg-gray-200 transition-colors">
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="rounded"
                />
                Auto-scroll
              </label>

              <button
                onClick={() => loadProjectAndLogs()}
                className="btn-secondary text-sm flex items-center gap-2"
              >
                <RefreshCw size={16} />
                Refresh
              </button>

              <button
                onClick={downloadLogs}
                className="btn-outline text-sm flex items-center gap-2"
                disabled={logs.length === 0}
              >
                <Download size={16} />
                Download
              </button>

              <button
                onClick={() => setFullscreen(!fullscreen)}
                className="btn-outline text-sm flex items-center gap-2"
              >
                {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                {fullscreen ? 'Exit' : 'Fullscreen'}
              </button>
            </div>
          </div>
        </div>

        {/* Logs Display */}
        <div className={`bg-white rounded-lg shadow-lg overflow-hidden ${fullscreen ? 'flex-1' : ''}`}>
          {filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {logs.length === 0 ? 'No logs available' : 'No logs match the filter'}
              </h3>
              <p className="text-gray-500">
                {project.status === 'pending' 
                  ? 'Pipeline is pending. Logs will appear once the build starts.' 
                  : logs.length === 0 ? 'No build logs found for this project.' : 'Try changing the filter.'}
              </p>
            </div>
          ) : (
            <div className={`overflow-y-auto ${fullscreen ? 'h-full' : 'max-h-[600px]'}`}>
              {filteredLogs.map((log, index) => {
                const logText = typeof log === 'string' ? log : log.message || JSON.stringify(log);
                const timestamp = log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : null;
                return (
                  <div key={index} className={`${getLogLineClass(logText)} flex items-start gap-2 hover:bg-opacity-80 transition-colors font-mono text-sm`}>
                    {getLogIcon(logText)}
                    <span className="text-gray-500 font-semibold min-w-[40px]">[{index + 1}]</span>
                    {timestamp && <span className="text-gray-500 text-xs">[{timestamp}]</span>}
                    <span className="flex-1">{logText}</span>
                  </div>
                );
              })}
              <div ref={logsEndRef} />
            </div>
          )}
        </div>

        {/* Teacher Feedback Form (Staff only) */}
        {user?.role === 'staff' && project.status === 'success' && (
          <div className="bg-white rounded-lg shadow-lg p-6 mt-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              📝 Provide Feedback
            </h3>
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Verdict <span className="text-red-500">*</span>
                </label>
                <select
                  value={feedbackForm.verdict}
                  onChange={(e) => setFeedbackForm(prev => ({ ...prev, verdict: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="excellent">✅ Excellent</option>
                  <option value="good">👍 Good</option>
                  <option value="needs_improvement">⚠️ Needs Improvement</option>
                  <option value="not_working">❌ Not Working</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categories (Optional)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['code', 'docker', 'database', 'auth', 'ui', 'performance', 'logic'].map(cat => (
                    <label key={cat} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={feedbackForm.categories.includes(cat)}
                        onChange={() => handleCategoryToggle(cat)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm capitalize">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={feedbackForm.comment}
                  onChange={(e) => setFeedbackForm(prev => ({ ...prev, comment: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="4"
                  maxLength={500}
                  placeholder="Provide detailed feedback for the student..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {feedbackForm.comment.length}/500 characters
                </p>
              </div>

              <button
                type="submit"
                disabled={feedbackSubmitting}
                className="btn-primary flex items-center justify-center gap-2"
              >
                {feedbackSubmitting ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} />
                    Submit Feedback
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Student Feedback Display */}
        {user?.role === 'student' && feedback && (
          <div className="bg-white rounded-lg shadow-lg p-6 mt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                💬 Teacher Feedback
              </h3>
              <button
                onClick={() => setShowFeedback(!showFeedback)}
                className="btn-outline text-sm"
              >
                {showFeedback ? 'Hide' : 'View Feedback'}
              </button>
            </div>

            {showFeedback && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Verdict</p>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    feedback.verdict === 'excellent' ? 'bg-green-100 text-green-800' :
                    feedback.verdict === 'good' ? 'bg-blue-100 text-blue-800' :
                    feedback.verdict === 'needs_improvement' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {feedback.verdict === 'excellent' && '✅ Excellent'}
                    {feedback.verdict === 'good' && '👍 Good'}
                    {feedback.verdict === 'needs_improvement' && '⚠️ Needs Improvement'}
                    {feedback.verdict === 'not_working' && '❌ Not Working'}
                  </span>
                </div>

                {feedback.categories && feedback.categories.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Areas Reviewed</p>
                    <div className="flex flex-wrap gap-2">
                      {feedback.categories.map(cat => (
                        <span key={cat} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm capitalize">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Comment</p>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-gray-800 whitespace-pre-wrap">{feedback.comment}</p>
                  </div>
                </div>

                <div className="text-xs text-gray-500">
                  Reviewed on {new Date(feedback.reviewedAt).toLocaleDateString()} at {new Date(feedback.reviewedAt).toLocaleTimeString()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Status Summary */}
        {!fullscreen && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-lg border-2 ${
              project.status === 'success' ? 'bg-green-50 border-green-300' : 
              project.status === 'failed' ? 'bg-red-50 border-red-300' : 
              'bg-gray-50 border-gray-300'
            }`}>
              {project.status === 'success' ? 
                <CheckCircle className="text-green-600" size={24} /> : 
                project.status === 'failed' ? 
                <XCircle className="text-red-600" size={24} /> : 
                <Activity className="text-gray-600" size={24} />
              }
              <p className="font-semibold mt-2">Build Status</p>
              <p className="text-sm capitalize">{project.status}</p>
            </div>

            <div className="bg-blue-50 border-2 border-blue-300 p-4 rounded-lg">
              <Terminal className="text-blue-600" size={24} />
              <p className="font-semibold mt-2">Log Lines</p>
              <p className="text-sm">{logs.length} total lines</p>
            </div>

            <div className="bg-purple-50 border-2 border-purple-300 p-4 rounded-lg">
              <Clock className="text-purple-600" size={24} />
              <p className="font-semibold mt-2">Last Updated</p>
              <p className="text-sm">{new Date(project.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogsViewer;