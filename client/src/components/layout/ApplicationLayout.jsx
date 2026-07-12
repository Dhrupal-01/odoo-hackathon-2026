import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

export default function ApplicationLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header element */}
      <Header />

      {/* Main content wrapper */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer element */}
      <footer className="bg-surface border-t border-border py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-secondary">
            &copy; {new Date().getFullYear()} SystemConsole. All rights reserved.
          </p>
          <div className="flex gap-4">
            <span className="text-xs text-text-secondary font-mono bg-bg px-2.5 py-1 rounded-custom border border-border">
              Env: Development
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
