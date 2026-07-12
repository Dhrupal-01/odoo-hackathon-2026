import React from 'react';
import { AlertCircle } from 'lucide-react';
import Button from './Button';

export default function ErrorState({
  title = 'An error occurred',
  message = 'Failed to load data. Please check your connection and try again.',
  onRetry
}) {
  return (
    <div
      className="flex flex-col items-center justify-center p-8 text-center bg-red-50/50 border border-red-200 rounded-custom max-w-lg mx-auto"
      role="alert"
    >
      <AlertCircle className="h-10 w-10 text-error mb-3" aria-hidden="true" />
      <h3 className="text-base font-semibold text-red-950 mb-1">{title}</h3>
      <p className="text-sm text-red-800 mb-5 leading-relaxed">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="danger">
          Retry Action
        </Button>
      )}
    </div>
  );
}
