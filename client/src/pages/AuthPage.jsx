import { useState } from 'react';
import { Activity } from 'lucide-react';
import BrandingPanel from '../components/auth/BrandingPanel';
import LoginCard from '../components/auth/LoginCard';

/**
 * AuthPage – responsive two-column authentication layout.
 * Left: premium branding panel (desktop only).
 * Right: login form (always visible).
 */
export default function AuthPage() {
  const [selectedAccount, setSelectedAccount] = useState(null);

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left branding column — hidden on mobile */}
      <div
        className="hidden lg:flex lg:w-[45%] relative overflow-hidden border-r border-slate-100"
        style={{
          background: 'linear-gradient(135deg, #f8f7ff 0%, #f0eeff 40%, #ede9fe 100%)',
        }}
      >
        {/* Subtle decorative circles */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-purple-100/50 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-16 w-80 h-80 rounded-full bg-indigo-100/50 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex items-center justify-center w-full h-full p-12">
          <BrandingPanel onSelectAccount={setSelectedAccount} />
        </div>
      </div>

      {/* Right form column */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10 bg-gradient-to-br from-slate-50 to-white">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2 mb-8 select-none">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-md shadow-purple-200">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
            TransitOps
          </span>
        </div>

        <LoginCard prefill={selectedAccount} />

        <p className="mt-6 text-xs text-slate-400 text-center">
          © {new Date().getFullYear()} TransitOps. Smart Transport Operations Platform.
        </p>
      </div>
    </div>
  );
}
