import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Truck, Users, Route, Wrench, Fuel, BarChart3, Settings
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'] },
  { name: 'Fleet', path: '/fleet', icon: Truck, roles: ['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'] },
  { name: 'Drivers', path: '/drivers', icon: Users, roles: ['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER'] },
  { name: 'Trips', path: '/trips', icon: Route, roles: ['FLEET_MANAGER', 'DISPATCHER'] },
  { name: 'Maintenance', path: '/maintenance', icon: Wrench, roles: ['FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'] },
  { name: 'Fuel & Expenses', path: '/fuel-expenses', icon: Fuel, roles: ['FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'] },
  { name: 'Analytics', path: '/analytics', icon: BarChart3, roles: ['FLEET_MANAGER', 'FINANCIAL_ANALYST'] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  const filteredItems = navItems.filter(item =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[220px] bg-sidebar flex flex-col z-40 border-r border-border-light">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Truck className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-text-sidebar-active tracking-tight leading-tight">TransitOps</h1>
            <p className="text-[10px] text-text-sidebar font-medium tracking-wide uppercase">Smart Transport</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {filteredItems.map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-sidebar-active text-text-sidebar-active border-l-3 border-primary ml-0'
                  : 'text-text-sidebar hover:bg-sidebar-hover hover:text-text-sidebar-active'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-primary' : 'text-text-sidebar group-hover:text-text-sidebar-active'}`} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-white/5">
        <p className="text-[10px] text-text-sidebar text-center">
          TransitOps © {new Date().getFullYear()}
        </p>
      </div>
    </aside>
  );
}
