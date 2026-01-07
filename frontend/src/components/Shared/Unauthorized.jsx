import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Home, ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Unauthorized = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Shield className="text-red-600" size={56} />
        </div>
        <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-600 mb-4">403</h1>
        <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center gap-2">
          <Lock size={32} />
          Access Denied
        </h2>
        <p className="text-gray-600 text-lg mb-8">Sorry, you don't have permission to access this page. This area is restricted.</p>
        {user && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <p className="text-sm text-gray-600 mb-2">Logged in as: </p>
            <p className="font-semibold text-gray-900">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
            <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold uppercase">{user.role}</span>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => window.history.back()} className="btn-outline flex items-center justify-center gap-2">
            <ArrowLeft size={20} />
            Go Back
          </button>
          <Link to="/" className="btn-primary flex items-center justify-center gap-2">
            <Home size={20} />
            Go Home
          </Link>
          {user && (
            <button onClick={handleLogout} className="btn-secondary flex items-center justify-center gap-2">
              <Lock size={20} />
              Logout
            </button>
          )}
        </div>
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">💡 <strong>Need access? </strong> Contact your administrator if you believe this is a mistake.</p>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;