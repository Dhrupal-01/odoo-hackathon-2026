import BrandingPanel from '../components/auth/BrandingPanel';
import SignupCard from '../components/auth/SignupCard';

/**
 * SignupPage – responsive two-column registration layout matching AuthPage style.
 * Left: premium branding panel (desktop only).
 * Right: signup form card.
 */
export default function SignupPage() {
  return (
    <div className="min-h-screen flex bg-white">
      {/* Left branding column — hidden on mobile */}
      <div
        className="hidden lg:flex lg:w-[45%] relative overflow-hidden border-r border-slate-100"
        style={{
          background: 'linear-gradient(135deg, #f8f7ff 0%, #f0eeff 40%, #ede9fe 100%)',
        }}
      >
        {/* Decorative background blurs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-purple-100/50 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-16 w-80 h-80 rounded-full bg-indigo-100/50 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex items-center justify-center w-full h-full p-12">
          <BrandingPanel />
        </div>
      </div>

      {/* Right form column */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10 bg-gradient-to-br from-slate-50 to-white overflow-y-auto">
        {/* Mobile logo header */}
        <div className="lg:hidden flex items-center gap-2 mb-6 select-none">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-md shadow-purple-200">
            <span className="text-white font-bold text-sm">T</span>
          </div>
          <span className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
            TransitOps
          </span>
        </div>

        <SignupCard />

        <p className="mt-6 text-xs text-slate-400 text-center">
          © {new Date().getFullYear()} TransitOps. Smart Transport Operations Platform.
        </p>
      </div>
    </div>
  );
}
