import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">404</h1>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Search className="text-gray-400" size={24} />
            <h2 className="text-3xl font-bold text-gray-900">Page Not Found</h2>
          </div>
        </div>
        <p className="text-gray-600 text-lg mb-8">Oops! The page you're looking for doesn't exist.  It might have been moved or deleted.</p>
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <p className="text-gray-700 mb-6">Here are some helpful links instead:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link to="/" className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all">
              <Home className="text-blue-600" size={32} />
              <span className="font-semibold text-gray-900">Home</span>
            </Link>
            <Link to="/projects" className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all">
              <Search className="text-blue-600" size={32} />
              <span className="font-semibold text-gray-900">Projects</span>
            </Link>
            <Link to="/dashboard" className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all">
              <Home className="text-blue-600" size={32} />
              <span className="font-semibold text-gray-900">Dashboard</span>
            </Link>
          </div>
        </div>
        <button onClick={() => window.history.back()} className="btn-outline flex items-center gap-2 mx-auto">
          <ArrowLeft size={20} />
          Go Back
        </button>
      </div>
    </div>
  );
};

export default NotFound;