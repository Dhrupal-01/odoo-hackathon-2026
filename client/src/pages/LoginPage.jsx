import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Truck } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import LoadingState from '../components/common/LoadingState';

const DEMO_ACCOUNTS = [
  { label: 'Fleet Manager', email: 'fleet.manager@example.com' },
  { label: 'Dispatcher', email: 'dispatcher@example.com' },
  { label: 'Safety Officer', email: 'safety.officer@example.com' },
  { label: 'Financial Analyst', email: 'financial.analyst@example.com' }
];

const DEMO_PASSWORD = 'Hackathon123!';

export default function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formState, setFormState] = useState({
    email: '',
    password: '',
    formError: '',
    fieldErrors: {}
  });

  const returnTo = location.state?.from?.pathname || '/dashboard';

  if (auth.status === 'loading' && !auth.isAuthenticated) {
    return <LoadingState message="Checking for an existing TransitOps session..." />;
  }

  if (auth.isAuthenticated) {
    return <Navigate to={returnTo} replace />;
  }

  function updateField(field, value) {
    setFormState(current => ({
      ...current,
      [field]: value,
      formError: '',
      fieldErrors: {
        ...current.fieldErrors,
        [field]: undefined
      }
    }));
  }

  function fillDemoAccount(email) {
    setFormState({
      email,
      password: DEMO_PASSWORD,
      formError: '',
      fieldErrors: {}
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await auth.login({
        email: formState.email.trim(),
        password: formState.password
      });

      navigate(returnTo, { replace: true });
    } catch (error) {
      setFormState(current => ({
        ...current,
        formError: error.message,
        fieldErrors: error.fieldErrors || {}
      }));
    }
  }

  const isSubmitting = auth.status === 'loading';

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f6f1_0%,#f4f1e8_100%)] px-4 py-10 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[12px] border border-stone-200 bg-white/90 p-8 shadow-sm sm:p-10">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-primary-soft text-primary">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-stone-500">TransitOps</p>
                <h1 className="text-3xl font-semibold tracking-tight text-text-primary">Operations control login</h1>
              </div>
            </div>

            <p className="mb-8 max-w-xl text-sm leading-7 text-text-secondary">
              Sign in with an existing seeded account to access the operational workspace. Session access is validated through the live backend on startup.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemoAccount(account.email)}
                  className="rounded-[10px] border border-stone-200 bg-stone-50 px-4 py-3 text-left transition-colors hover:border-primary hover:bg-primary-soft focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  <p className="text-sm font-semibold text-text-primary">{account.label}</p>
                  <p className="mt-1 text-xs text-text-secondary">{account.email}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-[12px] border border-stone-200 bg-white p-8 shadow-sm sm:p-10">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-stone-100 text-primary">
                <LockKeyhole className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-text-primary">Login</h2>
                <p className="text-sm text-text-secondary">Use your email and password to continue.</p>
              </div>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="mb-2 block text-sm font-medium text-text-primary" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={formState.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  className="min-h-[46px] w-full rounded-[10px] border border-border bg-surface px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                  placeholder="name@example.com"
                  required
                />
                {formState.fieldErrors.email ? (
                  <p className="mt-2 text-sm text-error">{formState.fieldErrors.email}</p>
                ) : null}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-text-primary" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={formState.password}
                    onChange={(event) => updateField('password', event.target.value)}
                    className="min-h-[46px] w-full rounded-[10px] border border-border bg-surface px-3 py-2 pr-12 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(current => !current)}
                    className="absolute inset-y-0 right-0 inline-flex min-w-[46px] items-center justify-center rounded-r-[10px] text-text-secondary transition-colors hover:text-text-primary focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {formState.fieldErrors.password ? (
                  <p className="mt-2 text-sm text-error">{formState.fieldErrors.password}</p>
                ) : null}
              </div>

              {formState.formError ? (
                <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  {formState.formError}
                </div>
              ) : null}

              <Button type="submit" className="w-full justify-center" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
