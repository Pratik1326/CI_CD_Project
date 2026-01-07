import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ error, errorInfo });
    if (window.showToast) window.showToast('An unexpected error occurred', 'error');
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-2xl w-full bg-white rounded-lg shadow-xl p-8 text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-red-600" size={48} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Oops!  Something went wrong</h1>
            <p className="text-gray-600 mb-6">We're sorry, but something unexpected happened. Don't worry, it's not your fault!</p>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
                <p className="font-mono text-sm text-red-800 mb-2"><strong>Error:</strong> {this.state.error.toString()}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-red-700 font-semibold text-sm">Stack Trace</summary>
                  <pre className="mt-2 text-xs text-red-600 overflow-auto">{this.state.errorInfo?. componentStack}</pre>
                </details>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={this.handleReset} className="btn-primary flex items-center justify-center gap-2">
                <RefreshCw size={20} />
                Reload Page
              </button>
              <Link to="/" className="btn-outline flex items-center justify-center gap-2">
                <Home size={20} />
                Go Home
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;