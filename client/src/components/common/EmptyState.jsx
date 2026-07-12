import React from 'react';
import { Database } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  title = 'No records found',
  message = 'There are currently no verification records inside the database.',
  actionLabel,
  onAction
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-border rounded-custom bg-surface max-w-lg mx-auto">
      <Database className="h-10 w-10 text-text-secondary mb-3 opacity-60" aria-hidden="true" />
      <h3 className="text-base font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-secondary mb-5 leading-relaxed">{message}</p>
      {onAction && actionLabel && (
        <Button onClick={onAction} variant="secondary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
