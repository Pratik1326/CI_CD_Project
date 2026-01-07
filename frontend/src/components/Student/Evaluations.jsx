import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import Toast from '../Shared/Toast';
import { Clock, CheckCircle, XCircle, Upload, Award, FileText, ExternalLink } from 'lucide-react';

const Evaluations = () => {
  const { user } = useAuth();
  const [evaluations, setEvaluations] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [selectedProject, setSelectedProject] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [evalsData, submissionsData, projectsData] = await Promise.all([
        api.evaluations.getAllEvaluations(),
        api.evaluations.getMySubmissions(),
        api.projects.getProjects()
      ]);
      
      setEvaluations(evalsData || []);
      setMySubmissions(submissionsData || []);
      setMyProjects(projectsData?.projects || []);
    } catch (error) {
      showToast('Failed to load evaluations', 'error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const hasSubmitted = (evaluationId) => {
    return mySubmissions.some(sub => sub.evaluation._id === evaluationId);
  };

  const getSubmission = (evaluationId) => {
    return mySubmissions.find(sub => sub.evaluation._id === evaluationId);
  };

  const handleSubmit = async () => {
    if (!selectedProject) {
      showToast('Please select a project', 'error');
      return;
    }

    try {
      await api.evaluations.submitToEvaluation({
        evaluationId: selectedEvaluation._id,
        projectId: selectedProject
      });
      
      showToast('Submitted successfully', 'success');
      setSelectedEvaluation(null);
      setSelectedProject('');
      loadData();
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to submit', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Open: { bg: 'bg-green-100', text: 'text-green-800', label: 'Open for Submission' },
      Closed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Closed' },
      Graded: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Grading Complete' }
    };
    return badges[status] || badges.Open;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Open':
        return <Clock className="w-5 h-5 text-green-500" />;
      case 'Closed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'Graded':
        return <CheckCircle className="w-5 h-5 text-blue-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Evaluations</h1>
          <p className="text-gray-600">Submit projects and view your marks</p>
        </div>

        {/* Evaluations List */}
        {evaluations.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <p className="text-gray-500 text-lg">No evaluations available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {evaluations.map((evaluation) => {
              const submitted = hasSubmitted(evaluation._id);
              const submission = getSubmission(evaluation._id);
              const statusBadge = getStatusBadge(evaluation.status);
              
              return (
                <div
                  key={evaluation._id}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(evaluation.status)}
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">{evaluation.name}</h3>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-1 ${statusBadge.bg} ${statusBadge.text}`}>
                          {statusBadge.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Maximum Marks:</span>
                      <span className="font-bold text-gray-800">{evaluation.maxMarks}</span>
                    </div>
                    
                    {evaluation.description && (
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {evaluation.description}
                      </p>
                    )}

                    <div className="text-xs text-gray-500">
                      Created: {new Date(evaluation.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  {/* Submission Status */}
                  {submitted ? (
                    <div className="border-t border-gray-200 pt-4 space-y-3">
                      <div className="flex items-center gap-2 text-blue-600 font-semibold">
                        <CheckCircle className="w-5 h-5" />
                        <span>Submitted</span>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-700">
                            {submission.project?.name || submission.project?.projectName}
                          </span>
                        </div>

                        <div className="text-xs text-gray-500">
                          Submitted: {new Date(submission.submittedAt).toLocaleString()}
                        </div>

                        {submission.marks !== null ? (
                          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Award className="w-5 h-5 text-green-600" />
                              <span className="font-bold text-green-800">Graded</span>
                            </div>
                            <div className="text-2xl font-bold text-green-700 mb-1">
                              {submission.marks} / {evaluation.maxMarks}
                            </div>
                            {submission.remarks && (
                              <div className="mt-2 text-sm text-gray-700">
                                <strong>Remarks:</strong> {submission.remarks}
                              </div>
                            )}
                            <div className="text-xs text-gray-500 mt-2">
                              Graded: {new Date(submission.gradedAt).toLocaleString()}
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-center gap-2">
                              <Clock className="w-5 h-5 text-yellow-600" />
                              <span className="text-sm font-medium text-yellow-800">
                                Awaiting Evaluation
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="border-t border-gray-200 pt-4">
                      {evaluation.status === 'Open' ? (
                        <button
                          onClick={() => setSelectedEvaluation(evaluation)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all font-medium"
                        >
                          <Upload className="w-5 h-5" />
                          Submit Project
                        </button>
                      ) : (
                        <div className="text-center py-3 text-gray-500 text-sm">
                          {evaluation.status === 'Closed' ? 'Submission Closed' : 'Not Available'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Submit Modal */}
        {selectedEvaluation && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Submit to: {selectedEvaluation.name}
              </h2>
              
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Maximum Marks:</strong> {selectedEvaluation.maxMarks}
                </p>
                {selectedEvaluation.description && (
                  <p className="text-sm text-gray-600 mt-2">{selectedEvaluation.description}</p>
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Project *
                </label>
                {myProjects.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    <p>No projects available</p>
                    <p className="text-sm mt-2">Upload a project first to submit</p>
                  </div>
                ) : (
                  <select
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">-- Choose a project --</option>
                    {myProjects.map((project) => (
                      <option key={project._id} value={project._id}>
                        {project.name || project.projectName} - {project.type} ({project.status})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={!selectedProject}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit
                </button>
                <button
                  onClick={() => {
                    setSelectedEvaluation(null);
                    setSelectedProject('');
                  }}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toast.show && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast({ show: false, message: '', type: '' })}
          />
        )}
      </div>
    </div>
  );
};

export default Evaluations;
