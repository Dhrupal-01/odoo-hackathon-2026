import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Truck, Eye, EyeOff, Sun, Moon } from 'lucide-react';

const roleInfo = [
  { role: 'Fleet Manager', access: 'Fleet, Maintenance, Analytics' },
  { role: 'Driver', access: 'Dashboard, Trips, Drivers' },
  { role: 'Safety Officer', access: 'Drivers, Compliance' },
  { role: 'Financial Analyst', access: 'Fuel & Expenses, Analytics' },
];

export default function Login() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    if (!result.success) {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — Branding */}
      <div className="hidden lg:flex lg:w-[45%] bg-surface relative flex-col justify-between p-10">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="absolute top-6 right-6 w-9 h-9 flex items-center justify-center rounded-lg bg-surface-secondary border border-border text-text-secondary hover:text-primary transition-all"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Truck className="w-5 h-5 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-text-primary mt-4">TransitOps</h1>
          <p className="text-sm text-text-secondary mt-1">Smart Transport Operations Platform</p>
        </div>

        <div className="flex-1 flex flex-col justify-center opacity-80">
          <div className="relative w-full h-32 overflow-hidden border-b-2 border-border/50">
            {/* The truck container driving continuously */}
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
              <div className="animate-bounce-slight text-primary drop-shadow-md">
                <Truck className="w-16 h-16" strokeWidth={1.5} fill="currentColor" />
              </div>
            </div>
            {/* Road lines moving backwards */}
            <div 
              className="absolute bottom-0 left-0 w-full h-1 bg-[repeating-linear-gradient(90deg,transparent,transparent_20px,currentColor_20px,currentColor_40px)] animate-road text-border" 
            />
          </div>
        </div>

        <p className="text-xs text-text-muted">TransitOps © {new Date().getFullYear()} — Fleet Pro</p>
      </div>

      {/* Right panel — Login form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-bg">
        <div className="w-full max-w-md">
          {/* Mobile branding */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary">TransitOps</h1>
              <p className="text-xs text-text-secondary">Smart Transport Operations</p>
            </div>
          </div>

          <h2 className="text-xl font-bold text-text-primary">Sign in to your account</h2>
          <p className="text-sm text-text-secondary mt-1 mb-6">Enter your credentials to continue</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm font-medium animate-fade-in">
              ✕ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@transitops.in"
                required
                className="w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2.5 pr-10 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Access info */}
          <div className="mt-6 p-4 rounded-lg bg-surface border border-border">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Access is scoped by role after login</p>
            <ul className="space-y-1">
              {roleInfo.map(r => (
                <li key={r.role} className="text-xs text-text-secondary">
                  <span className="font-medium text-text-primary">{r.role}</span> → {r.access}
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Login */}
          <div className="mt-6">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Quick Login (Demo)</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setEmail('fleet.manager@example.com'); setPassword('Hackathon123!'); }}
                className="px-3 py-2 text-xs font-medium bg-surface-secondary border border-border rounded-lg hover:border-primary hover:text-primary transition-colors text-left"
              >
                Fleet Manager
              </button>
              <button
                type="button"
                onClick={() => { setEmail('dispatcher@example.com'); setPassword('Hackathon123!'); }}
                className="px-3 py-2 text-xs font-medium bg-surface-secondary border border-border rounded-lg hover:border-primary hover:text-primary transition-colors text-left"
              >
                Driver
              </button>
              <button
                type="button"
                onClick={() => { setEmail('safety.officer@example.com'); setPassword('Hackathon123!'); }}
                className="px-3 py-2 text-xs font-medium bg-surface-secondary border border-border rounded-lg hover:border-primary hover:text-primary transition-colors text-left"
              >
                Safety Officer
              </button>
              <button
                type="button"
                onClick={() => { setEmail('financial.analyst@example.com'); setPassword('Hackathon123!'); }}
                className="px-3 py-2 text-xs font-medium bg-surface-secondary border border-border rounded-lg hover:border-primary hover:text-primary transition-colors text-left"
              >
                Financial Analyst
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
