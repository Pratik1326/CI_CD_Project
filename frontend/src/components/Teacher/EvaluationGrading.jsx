import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import Toast from '../Shared/Toast';
import { ArrowLeft, Save, CheckCircle, XCircle, Clock, User, FileText } from 'lucide-react';

const EvaluationGrading = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evaluation, setEvaluation] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [gradingData, setGradingData] = useState({});

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [evalData, submissionsData] = await Promise.all([
        api.evaluations.getEvaluationById(id),
        api.evaluations.getEvaluationSubmissions(id)
      ]);
      
      setEvaluation(evalData);
      setSubmissions(submissionsData || []);
      
      // Initialize grading data
      const initialData = {};
      (submissionsData || []).forEach(sub => {
        initialData[sub._id] = {
          marks: sub.marks !== null ? sub.marks : '',
          remarks: sub.remarks || ''
        };
      });
      setGradingData(initialData);
    } catch (error) {
      showToast('Failed to load evaluation data', 'error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const handleMarksChange = (submissionId, marks) => {
    setGradingData({
      ...gradingData,
      [submissionId]: {
        ...gradingData[submissionId],
        marks
      }
    });
  };

  const handleRemarksChange = (submissionId, remarks) => {
    setGradingData({
      ...gradingData,
      [submissionId]: {
        ...gradingData[submissionId],
        remarks
      }
    });
  };

  const handleSubmitGrade = async (submissionId) => {
    const data = gradingData[submissionId];
    
    if (data.marks === '' || data.marks === null) {
      showToast('Please enter marks', 'error');
      return;
    }

    const marks = parseFloat(data.marks);
    if (isNaN(marks) || marks < 0 || marks > evaluation.maxMarks) {
      showToast(`Marks must be between 0 and ${evaluation.maxMarks}`, 'error');
      return;
    }

    try {
      await api.evaluations.assignMarks(submissionId, {
        marks,
        remarks: data.remarks
      });
      
      showToast('Marks assigned successfully', 'success');
      loadData(); // Reload to show updated data
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to assign marks', 'error');
    }
  };

  const getSubmissionStatus = (submission) => {
    if (submission.marks !== null) {
      return { text: 'Graded', icon: CheckCircle, color: 'text-green-500' };
    }
    return { text: 'Pending', icon: Clock, color: 'text-yellow-500' };
  };

  if (loading) return <LoadingSpinner />;

  if (!evaluation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-red-500 text-lg">Evaluation not found</p>
          <button
            onClick={() => navigate('/teacher/evaluations')}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            Back to Evaluations
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/teacher/evaluations')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Evaluations
          </button>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{evaluation.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <span>Max Marks: <strong className="text-gray-800">{evaluation.maxMarks}</strong></span>
              <span>Status: <strong className="text-gray-800">{evaluation.status}</strong></span>
              <span>Submissions: <strong className="text-gray-800">{submissions.length}</strong></span>
            </div>
            {evaluation.description && (
              <p className="mt-3 text-gray-600">{evaluation.description}</p>
            )}
          </div>
        </div>

        {/* Submissions */}
        {submissions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <p className="text-gray-500 text-lg">No submissions yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => {
              const status = getSubmissionStatus(submission);
              const StatusIcon = status.icon;
              
              return (
                <div
                  key={submission._id}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Student Info */}
                    <div className="lg:col-span-3">
                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-gray-400 mt-1" />
                        <div>
                          <h3 className="font-bold text-gray-800">{submission.student?.name}</h3>
                          <p className="text-sm text-gray-500">{submission.student?.email}</p>
                          {submission.student?.rollNumber && (
                            <p className="text-xs text-gray-400 mt-1">
                              Roll: {submission.student.rollNumber}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Project Info */}
                    <div className="lg:col-span-3">
                      <div className="flex items-start gap-3">
                        <FileText className="w-5 h-5 text-gray-400 mt-1" />
                        <div>
                          <h4 className="font-semibold text-gray-700">Project</h4>
                          <p className="text-sm text-gray-600">{submission.project?.name || submission.project?.projectName}</p>
                          {submission.project?.githubUrl && (
                            <a
                              href={submission.project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-500 hover:text-blue-700 mt-1 inline-block"
                            >
                              View GitHub
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Grading Section */}
                    <div className="lg:col-span-6">
                      <div className="flex items-center gap-2 mb-3">
                        <StatusIcon className={`w-5 h-5 ${status.color}`} />
                        <span className={`font-semibold ${status.color}`}>{status.text}</span>
                        {submission.gradedAt && (
                          <span className="text-xs text-gray-400 ml-auto">
                            Graded: {new Date(submission.gradedAt).toLocaleString()}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Marks (Max: {evaluation.maxMarks})
                          </label>
                          <input
                            type="number"
                            value={gradingData[submission._id]?.marks || ''}
                            onChange={(e) => handleMarksChange(submission._id, e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter marks"
                            min="0"
                            max={evaluation.maxMarks}
                            step="0.5"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Remarks (Optional)
                          </label>
                          <input
                            type="text"
                            value={gradingData[submission._id]?.remarks || ''}
                            onChange={(e) => handleRemarksChange(submission._id, e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Add remarks..."
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => handleSubmitGrade(submission._id)}
                        className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all font-medium"
                      >
                        <Save className="w-4 h-4" />
                        {submission.marks !== null ? 'Update Grade' : 'Assign Grade'}
                      </button>

                      {submission.marks !== null && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-sm text-blue-800">
                            <strong>Current: {submission.marks}/{evaluation.maxMarks}</strong>
                            {submission.remarks && ` - ${submission.remarks}`}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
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

export default EvaluationGrading;
