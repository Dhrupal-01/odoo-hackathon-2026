import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading details...' }) {
  return (
    <div
      className="flex flex-col items-center justify-center p-8 text-center"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" aria-hidden="true" />
      <p className="text-sm text-text-secondary">{message}</p>
    </div>
  );
}
