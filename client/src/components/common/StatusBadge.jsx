import React from 'react';

export default function StatusBadge({ status }) {
  const normalizedStatus = (status || '').toLowerCase().trim();

  let styles = "bg-stone-100 text-stone-600 border-stone-200"; // Default idle

  if (normalizedStatus === 'connected' || normalizedStatus === 'healthy' || normalizedStatus === 'success') {
    styles = "bg-green-50 text-green-700 border-green-200";
  } else if (normalizedStatus === 'checking' || normalizedStatus === 'loading' || normalizedStatus === 'warning') {
    styles = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (normalizedStatus === 'unavailable' || normalizedStatus === 'error' || normalizedStatus === 'failed') {
    styles = "bg-red-50 text-red-700 border-red-200";
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}>
      <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${
        normalizedStatus === 'connected' || normalizedStatus === 'healthy' || normalizedStatus === 'success' ? 'bg-green-500' :
        normalizedStatus === 'checking' || normalizedStatus === 'loading' || normalizedStatus === 'warning' ? 'bg-amber-500' :
        normalizedStatus === 'unavailable' || normalizedStatus === 'error' || normalizedStatus === 'failed' ? 'bg-red-500' :
        'bg-stone-400'
      }`} />
      {status || 'Unknown'}
    </span>
  );
}
