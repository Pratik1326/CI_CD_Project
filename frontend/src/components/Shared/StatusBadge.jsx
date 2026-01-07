import React from 'react';
import { PROJECT_STATUS, STATUS_COLORS, STATUS_ICONS } from '../../utils/constants';
import { Clock, Play, CheckCircle, XCircle, AlertCircle, Pause, Loader2 } from 'lucide-react';

const StatusBadge = ({ status, showIcon = true, showDot = false, size = 'medium', className = '' }) => {
  const colorClass = STATUS_COLORS[status] || STATUS_COLORS.pending; // Get color classes

  const statusText = { // Status display text
    [PROJECT_STATUS.PENDING]: 'Pending',
    [PROJECT_STATUS.RUNNING]: 'Running',
    [PROJECT_STATUS. SUCCESS]: 'Success',
    [PROJECT_STATUS.FAILED]:  'Failed',
    [PROJECT_STATUS. STOPPED]: 'Stopped',
    [PROJECT_STATUS. QUEUED]: 'Queued'
  }[status] || 'Unknown';

  const iconComponents = { // Icon components
    pending: Clock,
    running:  Loader2,
    success: CheckCircle,
    failed: XCircle,
    stopped:  Pause,
    queued: AlertCircle
  };

  const Icon = iconComponents[status] || Clock;

  const sizeClasses = { // Size configurations
    small: 'text-xs px-2 py-0.5',
    medium: 'text-sm px-3 py-1',
    large:  'text-base px-4 py-2'
  };

  const iconSizes = {
    small: 12,
    medium: 14,
    large: 16
  };

  const sizeClass = sizeClasses[size] || sizeClasses.medium;
  const iconSize = iconSizes[size] || iconSizes.medium;

  return (
    <span className={`badge ${colorClass} ${sizeClass} inline-flex items-center gap-1. 5 font-medium ${className}`}>
      {showDot && <span className={`w-2 h-2 rounded-full ${status === 'running' ? 'animate-pulse' : ''} ${status === 'success' ? 'bg-green-500' : status === 'failed' ? 'bg-red-500' : status === 'running' ? 'bg-blue-500' : 'bg-yellow-500'}`}></span>}
      {showIcon && <Icon size={iconSize} className={status === 'running' ? 'animate-spin' : ''} />}
      <span>{statusText}</span>
    </span>
  );
};

// Status Badge with Emoji
export const EmojiStatusBadge = ({ status, className = '' }) => {
  const emojiMap = {
    pending: '⏳',
    running: '🔄',
    success: '✅',
    failed: '❌',
    stopped: '⏹️',
    queued: '⏸️'
  };

  const colorClass = STATUS_COLORS[status] || STATUS_COLORS.pending;

  const statusText = {
    [PROJECT_STATUS.PENDING]: 'Pending',
    [PROJECT_STATUS.RUNNING]: 'Running',
    [PROJECT_STATUS.SUCCESS]: 'Success',
    [PROJECT_STATUS.FAILED]: 'Failed',
    [PROJECT_STATUS.STOPPED]: 'Stopped',
    [PROJECT_STATUS.QUEUED]: 'Queued'
  }[status] || 'Unknown';

  return (
    <span className={`badge ${colorClass} inline-flex items-center gap-1.5 ${className}`}>
      <span className={status === 'running' ? 'animate-spin' : ''}>{emojiMap[status] || '❓'}</span>
      <span>{statusText}</span>
    </span>
  );
};

// Minimal Status Dot (for compact views)
export const StatusDot = ({ status, size = 'medium', showTooltip = true }) => {
  const sizeClasses = {
    small: 'w-2 h-2',
    medium: 'w-3 h-3',
    large: 'w-4 h-4'
  };

  const colorClasses = {
    pending: 'bg-yellow-500',
    running: 'bg-blue-500 animate-pulse',
    success:  'bg-green-500',
    failed: 'bg-red-500',
    stopped: 'bg-gray-500',
    queued: 'bg-purple-500'
  };

  const statusLabels = {
    pending: 'Pending',
    running:  'Running',
    success:  'Success',
    failed:  'Failed',
    stopped:  'Stopped',
    queued: 'Queued'
  };

  return (
    <span className={`inline-block rounded-full ${sizeClasses[size]} ${colorClasses[status] || colorClasses.pending}`} title={showTooltip ? statusLabels[status] : ''}></span>
  );
};

// Status Progress Bar
export const StatusProgress = ({ status, percentage = 0 }) => {
  const colorMap = {
    pending: 'bg-yellow-500',
    running: 'bg-blue-500',
    success: 'bg-green-500',
    failed:  'bg-red-500'
  };

  const bgColor = colorMap[status] || colorMap.pending;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <StatusBadge status={status} size="small" />
        {status === 'running' && <span className="text-xs text-gray-600">{percentage}%</span>}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div className={`${bgColor} h-full transition-all duration-300 ${status === 'running' ?  'animate-pulse' : ''}`} style={{ width: `${status === 'running' ? percentage :  status === 'success' ? 100 : 0}%` }}></div>
      </div>
    </div>
  );
};

// Status Card (for detailed views)
export const StatusCard = ({ status, title, description, timestamp }) => {
  const colorClass = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const Icon = {
    pending: Clock,
    running: Loader2,
    success: CheckCircle,
    failed: XCircle,
    stopped: Pause,
    queued: AlertCircle
  }[status] || Clock;

  const bgColors = {
    pending: 'bg-yellow-50 border-yellow-200',
    running: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    failed: 'bg-red-50 border-red-200',
    stopped:  'bg-gray-50 border-gray-200',
    queued: 'bg-purple-50 border-purple-200'
  };

  return (
    <div className={`rounded-lg border-2 p-4 ${bgColors[status]}`}>
      <div className="flex items-start gap-3">
        <Icon size={24} className={`mt-0.5 ${status === 'running' ? 'animate-spin' : ''}`} />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-semibold text-gray-900">{title}</h4>
            <StatusBadge status={status} size="small" showIcon={false} />
          </div>
          {description && <p className="text-sm text-gray-600 mb-2">{description}</p>}
          {timestamp && <p className="text-xs text-gray-500">{new Date(timestamp).toLocaleString()}</p>}
        </div>
      </div>
    </div>
  );
};

export default StatusBadge;