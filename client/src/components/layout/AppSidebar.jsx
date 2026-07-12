import { NavLink } from 'react-router-dom';
import { LogOut, Truck } from 'lucide-react';
import { getRoleLabel } from '../../constants/permissions';
import { getVisibleNavItems } from '../../utils/navigation';
import { useAuth } from '../../hooks/useAuth';

export default function AppSidebar({ isMobile = false, onNavigate }) {
  const auth = useAuth();
  const navItems = getVisibleNavItems(auth.user);

  function handleLogout() {
    auth.logout();
    onNavigate?.();
  }

  return (
    <div className={`flex h-full flex-col ${isMobile ? 'w-full max-w-xs' : ''}`}>
      <div className="border-b border-border px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-primary text-surface">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">TransitOps</p>
            <p className="text-lg font-semibold text-text-primary">Operations</p>
          </div>
        </div>
      </div>

      <div className="border-b border-border px-5 py-4">
        <p className="text-sm font-semibold text-text-primary">{auth.user?.name}</p>
        <p className="mt-1 text-sm text-text-secondary">{getRoleLabel(auth.user?.role)}</p>
        <p className="mt-1 text-xs text-text-secondary">{auth.user?.email}</p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Application navigation">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) => `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-soft text-primary'
                  : 'text-text-secondary hover:bg-stone-50 hover:text-text-primary'
              }`}
              end
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-[10px] border border-border px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-stone-50 focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
