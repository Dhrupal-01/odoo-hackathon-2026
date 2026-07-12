import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-border bg-stone-100 text-stone-600">
        <HelpCircle className="h-8 w-8" />
      </div>
      <h1 className="text-4xl font-semibold text-text-primary tracking-tight mb-2">404</h1>
      <h2 className="mb-3 text-lg font-semibold text-text-primary">Page not found</h2>
      <p className="mb-8 max-w-md text-sm leading-relaxed text-text-secondary">
        The requested route does not exist in the current TransitOps workspace. Use the primary navigation to return to a supported operational view.
      </p>
      <Link to="/" className="focus-ring rounded-custom">
        <Button variant="primary">
          Return to workspace
        </Button>
      </Link>
    </div>
  );
}
