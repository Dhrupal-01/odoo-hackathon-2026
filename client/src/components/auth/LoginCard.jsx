import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, AlertCircle } from 'lucide-react';
import AuthHeader from './AuthHeader';
import InputField from './InputField';
import PasswordInput from './PasswordInput';
import RememberMe from './RememberMe';
import { login } from '../../services/authService';

export default function LoginCard({ prefill }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!prefill) return;
    setEmail(prefill.email);
    setPassword(prefill.password);
    setEmailError('');
    setPasswordError('');
    setApiError('');
  }, [prefill]);

  const validateEmail = (val) => {
    if (!val) return 'Email address is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Please enter a valid email address.';
    return '';
  };

  const validatePassword = (val) => {
    if (!val) return 'Password is required.';
    if (val.length < 6) return 'Password must be at least 6 characters.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);
    if (eErr || pErr) return;

    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.success && result.data?.token) {
        localStorage.setItem('transitops_token', result.data.token);
        localStorage.setItem('transitops_user', JSON.stringify(result.data.user));
        if (rememberMe) localStorage.setItem('rememberedEmail', email);
        else localStorage.removeItem('rememberedEmail');
        navigate('/');
      } else {
        setApiError(result.message || 'Invalid email or password.');
      }
    } catch {
      setApiError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[450px] bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 shadow-lg shadow-slate-100/60 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <AuthHeader />

      {apiError && (
        <div
          className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl mb-6 text-sm font-medium animate-in fade-in duration-200"
          role="alert"
        >
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <InputField
          label="Email Address"
          id="email"
          type="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(''); }}
          error={emailError}
          required
          icon={Mail}
        />

        <PasswordInput
          label="Password"
          id="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); if (passwordError) setPasswordError(''); }}
          error={passwordError}
          required
        />

        <div className="flex items-center justify-between gap-4">
          <RememberMe checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
          <a href="#forgot" className="text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors select-none">
            Forgot Password?
          </a>
        </div>

        {/* Demo credentials from DB */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 leading-relaxed space-y-1">
          <p className="font-semibold text-slate-700 mb-1.5">Demo accounts — password: <span className="font-mono text-purple-600">Hackathon123!</span></p>
          <p>🟦 fleet.manager@example.com <span className="text-slate-400">(Fleet Manager)</span></p>
          <p>🟩 dispatcher@example.com <span className="text-slate-400">(Dispatcher)</span></p>
          <p>🟨 safety.officer@example.com <span className="text-slate-400">(Safety Officer)</span></p>
          <p>🟧 financial.analyst@example.com <span className="text-slate-400">(Financial Analyst)</span></p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 inline-flex items-center justify-center text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 active:from-purple-800 active:to-indigo-800 rounded-xl shadow-md shadow-purple-200/50 hover:scale-[1.01] active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Signing In...</span>
            </div>
          ) : (
            <span>Sign In to TransitOps</span>
          )}
        </button>

        <div className="text-center pt-2">
          <p className="text-xs text-slate-500">
            Don't have an account?{' '}
            <a href="/signup" className="text-purple-600 font-semibold hover:text-purple-700 transition-colors">
              Create Account
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
