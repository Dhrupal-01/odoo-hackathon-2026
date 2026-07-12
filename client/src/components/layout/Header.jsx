import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Activity, Server } from 'lucide-react';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/' },
    { name: 'System Status', path: '/status' }
  ];

  const activeClassName = "inline-flex items-center px-1 pt-1 border-b-2 border-primary text-sm font-medium text-text-primary";
  const inactiveClassName = "inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-text-secondary hover:border-border hover:text-text-primary transition-colors";

  const activeMobileClassName = "block pl-3 pr-4 py-2 border-l-4 border-primary text-base font-medium text-primary bg-primary-soft";
  const inactiveMobileClassName = "block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-text-secondary hover:bg-bg hover:border-border hover:text-text-primary transition-colors";

  return (
    <header className="bg-surface border-b border-border sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo Section */}
          <div className="flex">
            <div className="flex-shrink-0 flex items-center gap-2">
              <Server className="h-6 w-6 text-primary" />
              <span className="font-semibold text-text-primary tracking-tight text-lg">
                SystemConsole
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden sm:ml-8 sm:flex sm:space-x-8" aria-label="Main Navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => isActive ? activeClassName : inactiveClassName}
                  end
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Mobile menu button */}
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-custom text-text-secondary hover:text-text-primary hover:bg-bg focus:outline-hidden focus:ring-2 focus:ring-inset focus:ring-primary focus:ring-offset-2 transition-colors min-h-[44px] min-w-[44px]"
              aria-controls="mobile-menu"
              aria-expanded={isOpen}
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      <div
        className={`${isOpen ? 'block' : 'hidden'} sm:hidden border-t border-border`}
        id="mobile-menu"
      >
        <nav className="pt-2 pb-3 space-y-1" aria-label="Mobile Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => isActive ? activeMobileClassName : inactiveMobileClassName}
              end
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
