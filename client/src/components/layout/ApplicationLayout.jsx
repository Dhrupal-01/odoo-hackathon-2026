import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import TopBar from './TopBar';

export default function ApplicationLayout() {
  const [isNavigationOpen, setIsNavigationOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg text-text-primary lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="hidden border-r border-border bg-surface lg:block">
        <AppSidebar />
      </aside>

      {isNavigationOpen ? (
        <div className="fixed inset-0 z-50 flex bg-stone-950/35 lg:hidden" role="presentation">
          <div className="h-full bg-surface shadow-lg">
            <AppSidebar isMobile onNavigate={() => setIsNavigationOpen(false)} />
          </div>
          <button
            type="button"
            className="flex-1"
            onClick={() => setIsNavigationOpen(false)}
            aria-label="Close navigation"
          />
        </div>
      ) : null}

      <div className="min-w-0">
        <TopBar onOpenNavigation={() => setIsNavigationOpen(true)} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
        <footer className="border-t border-border bg-surface px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 text-xs text-text-secondary sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} TransitOps. Data shown here is loaded from the live operational API.</p>
            <Link to="/status" className="font-medium text-text-secondary underline-offset-2 hover:text-text-primary hover:underline">
              System Status
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
