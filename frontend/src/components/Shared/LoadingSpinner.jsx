import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ size = 'medium', text = '', className = '' }) => {
  const sizeClasses = { // Size configurations
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
    xlarge: 'w-16 h-16'
  };

  const textSizes = { // Text size based on spinner size
    small: 'text-xs',
    medium: 'text-sm',
    large: 'text-base',
    xlarge: 'text-lg'
  };

  const spinnerSize = sizeClasses[size] || sizeClasses.medium;
  const textSize = textSizes[size] || textSizes.medium;

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      {/* Animated Spinner */}
      <Loader2 className={`${spinnerSize} text-blue-600 animate-spin`} />
      
      {/* Optional Loading Text */}
      {text && (
        <p className={`text-gray-600 ${textSize} font-medium animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );
};

// Inline Spinner (for buttons)
export const InlineSpinner = ({ size = 'small', className = '' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-5 h-5',
    large: 'w-6 h-6'
  };

  return (
    <Loader2 className={`${sizeClasses[size]} animate-spin ${className}`} />
  );
};

// Full Page Loading Overlay
export const FullPageSpinner = ({ text = 'Loading...' }) => {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-90 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-700 text-lg font-semibold animate-pulse">{text}</p>
      </div>
    </div>
  );
};

// Skeleton Loader for content placeholders
export const SkeletonLoader = ({ type = 'text', className = '' }) => {
  const types = {
    text: 'h-4 w-full bg-gray-200 rounded animate-pulse',
    title: 'h-6 w-3/4 bg-gray-200 rounded animate-pulse',
    circle: 'w-12 h-12 bg-gray-200 rounded-full animate-pulse',
    rectangle: 'h-32 w-full bg-gray-200 rounded animate-pulse',
    card: 'h-64 w-full bg-gray-200 rounded-lg animate-pulse'
  };

  return <div className={`${types[type]} ${className}`}></div>;
};

// Dots Loading Animation
export const DotsLoader = ({ className = '' }) => {
  return (
    <div className={`flex space-x-2 ${className}`}>
      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
    </div>
  );
};

// Progress Spinner with Percentage
export const ProgressSpinner = ({ percentage = 0, size = 'large' }) => {
  const sizeClasses = {
    medium: 'w-16 h-16',
    large: 'w-24 h-24',
    xlarge: 'w-32 h-32'
  };

  const radius = size === 'medium' ? 28 : size === 'large' ? 44 : 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`relative ${sizeClasses[size]}`}>
      <svg className="transform -rotate-90" viewBox="0 0 120 120">
        {/* Background Circle */}
        <circle cx="60" cy="60" r={radius} stroke="currentColor" strokeWidth="8" fill="none" className="text-gray-200" />
        {/* Progress Circle */}
        <circle cx="60" cy="60" r={radius} stroke="currentColor" strokeWidth="8" fill="none" className="text-blue-600 transition-all duration-300" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      {/* Percentage Text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold text-gray-700">{percentage}%</span>
      </div>
    </div>
  );
};

export default LoadingSpinner;