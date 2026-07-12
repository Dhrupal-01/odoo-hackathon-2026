import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="h-16 w-16 bg-stone-100 text-stone-600 rounded-full flex items-center justify-center mb-6 border border-border">
        <HelpCircle className="h-8 w-8" />
      </div>
      <h1 className="text-4xl font-semibold text-text-primary tracking-tight mb-2">404</h1>
      <h2 className="text-lg font-semibold text-text-primary mb-3">Page Not Found</h2>
      <p className="text-sm text-text-secondary max-w-md mb-8 leading-relaxed">
        The requested path does not exist in the dashboard navigation schema.
      </p>
      <Link to="/" className="focus-ring rounded-custom">
        <Button variant="primary">
          Return to Dashboard
        </Button>
      </Link>
    </div>
  );
}
