import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { getPageTitle } from '../../utils/navigation';

export default function TopBar({ onOpenNavigation }) {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="flex min-h-16 items-center gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenNavigation}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-border text-text-secondary transition-colors hover:bg-stone-50 hover:text-text-primary focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">TransitOps</p>
          <h1 className="text-lg font-semibold text-text-primary">{getPageTitle(location.pathname)}</h1>
        </div>
      </div>
    </header>
  );
}
