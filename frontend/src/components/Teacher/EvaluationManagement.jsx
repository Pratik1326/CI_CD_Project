import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import Toast from '../Shared/Toast';
import { Plus, Edit, Trash2, Users, Download, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';

const EvaluationManagement = () => {
  const { user } = useAuth();
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvaluation, setEditingEvaluation] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  
  const [formData, setFormData] = useState({
    name: '',
    maxMarks: '',
    description: '',
    status: 'Open'
  });

  useEffect(() => {
    loadEvaluations();
  }, []);

  const loadEvaluations = async () => {
    try {
      setLoading(true);
      const data = await api.evaluations.getAllEvaluations();
      setEvaluations(data || []);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.maxMarks) {
      showToast('Name and maximum marks are required', 'error');
      return;
    }

    if (formData.maxMarks <= 0) {
      showToast('Maximum marks must be greater than 0', 'error');
      return;
    }

    try {
      if (editingEvaluation) {
        await api.evaluations.updateEvaluation(editingEvaluation._id, formData);
        showToast('Evaluation updated successfully', 'success');
      } else {
        await api.evaluations.createEvaluation(formData);
        showToast('Evaluation created successfully', 'success');
      }
      
      resetForm();
      loadEvaluations();
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to save evaluation', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure? This will delete all associated submissions.')) {
      return;
    }

    try {
      await api.evaluations.deleteEvaluation(id);
      showToast('Evaluation deleted successfully', 'success');
      loadEvaluations();
    } catch (error) {
      showToast('Failed to delete evaluation', 'error');
    }
  };

  const handleEdit = (evaluation) => {
    setEditingEvaluation(evaluation);
    setFormData({
      name: evaluation.name,
      maxMarks: evaluation.maxMarks,
      description: evaluation.description || '',
      status: evaluation.status
    });
    setShowCreateModal(true);
  };

  const resetForm = () => {
    setFormData({ name: '', maxMarks: '', description: '', status: 'Open' });
    setEditingEvaluation(null);
    setShowCreateModal(false);
  };

  const downloadReport = async (evaluationId, evaluationName) => {
    try {
      const response = await api.evaluations.downloadReport(evaluationId);
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${evaluationName.replace(/\s+/g, '_')}_Report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      showToast('Report downloaded successfully', 'success');
    } catch (error) {
      showToast('Failed to download report', 'error');
    }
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

  const getStatusBadge = (status) => {
    const colors = {
      Open: 'bg-green-100 text-green-800',
      Closed: 'bg-red-100 text-red-800',
      Graded: 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Evaluation Management</h1>
          <p className="text-gray-600">Create and manage student evaluations</p>
        </div>

        {/* Create Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            Create New Evaluation
          </button>
        </div>

        {/* Evaluations Grid */}
        {evaluations.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <p className="text-gray-500 text-lg">No evaluations created yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
            >
              Create your first evaluation
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {evaluations.map((evaluation) => (
              <div
                key={evaluation._id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-6 border border-gray-100"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(evaluation.status)}
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{evaluation.name}</h3>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-1 ${getStatusBadge(evaluation.status)}`}>
                        {evaluation.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Max Marks:</span>
                    <span className="font-bold text-gray-800">{evaluation.maxMarks}</span>
                  </div>
                  
                  {evaluation.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{evaluation.description}</p>
                  )}

                  <div className="text-xs text-gray-500">
                    Created: {new Date(evaluation.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                  <Link
                    to={`/teacher/evaluations/${evaluation._id}/grade`}
                    className="flex items-center gap-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                  >
                    <Users className="w-4 h-4" />
                    Grade
                  </Link>
                  
                  <button
                    onClick={() => handleEdit(evaluation)}
                    className="flex items-center gap-1 px-3 py-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors text-sm font-medium"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  
                  <button
                    onClick={() => downloadReport(evaluation._id, evaluation.name)}
                    className="flex items-center gap-1 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                  >
                    <Download className="w-4 h-4" />
                    CSV
                  </button>
                  
                  <button
                    onClick={() => handleDelete(evaluation._id)}
                    className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {editingEvaluation ? 'Edit Evaluation' : 'Create New Evaluation'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Evaluation Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Review-1, Final Demo"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Marks *
                  </label>
                  <input
                    type="number"
                    value={formData.maxMarks}
                    onChange={(e) => setFormData({ ...formData, maxMarks: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="100"
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="3"
                    placeholder="Brief description..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                    <option value="Graded">Graded</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all font-medium"
                  >
                    {editingEvaluation ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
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

export default EvaluationManagement;
