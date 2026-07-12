import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Briefcase, Phone, Hash, ShieldCheck, AlertCircle } from 'lucide-react';
import InputField from './InputField';
import PasswordInput from './PasswordInput';
import DepartmentDropdown from './DepartmentDropdown';
import StrengthIndicator from './StrengthIndicator';
import { register } from '../../services/authService';

export default function SignupCard() {
  const navigate = useNavigate();
  
  // Form fields state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    employeeId: '',
    phone: '',
    department: '',
    password: '',
    confirmPassword: ''
  });

  const [agreeTerms, setAgreeTerms] = useState(false);

  // Field validation errors
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Live validation helpers
  const validateField = (name, value) => {
    let errorMsg = '';
    
    switch (name) {
      case 'name':
        if (!value) errorMsg = 'Full name is required.';
        else if (value.trim().length < 3) errorMsg = 'Name must be at least 3 characters.';
        break;
      case 'email':
        if (!value) errorMsg = 'Email address is required.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errorMsg = 'Please enter a valid email address.';
        break;
      case 'employeeId':
        if (!value) errorMsg = 'Employee ID is required.';
        break;
      case 'phone':
        if (!value) errorMsg = 'Contact number is required.';
        else if (!/^\d{10}$/.test(value)) errorMsg = 'Contact number must be exactly 10 digits.';
        break;
      case 'department':
        if (!value) errorMsg = 'Department selection is required.';
        break;
      case 'password':
        const hasUppercase = /[A-Z]/.test(value);
        const hasLowercase = /[a-z]/.test(value);
        const hasNumber = /[0-9]/.test(value);
        const hasSpecial = /[^A-Za-z0-9]/.test(value);
        if (!value) errorMsg = 'Password is required.';
        else if (value.length < 8 || !hasUppercase || !hasLowercase || !hasNumber || !hasSpecial) {
          errorMsg = 'Password must meet all strength criteria.';
        }
        break;
      case 'confirmPassword':
        if (!value) errorMsg = 'Please confirm your password.';
        else if (value !== formData.password) errorMsg = 'Passwords do not match.';
        break;
      default:
        break;
    }
    return errorMsg;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear dynamic error if valid
    const fieldErr = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: fieldErr }));
    
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    // Final client-side validation check
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    if (!agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the Terms and Privacy Policy.';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);

    const payload = {
      name: formData.name,
      email: formData.email,
      employeeId: formData.employeeId,
      phone: formData.phone,
      department: formData.department,
      password: formData.password
    };

    const response = await register(payload);

    if (response.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } else {
      setLoading(false);
      // Map API inline validation failures
      if (response.message.toLowerCase().includes('email already exists')) {
        setErrors(prev => ({ ...prev, email: 'Email already exists.' }));
      } else if (response.message.toLowerCase().includes('employee id already exists')) {
        setErrors(prev => ({ ...prev, employeeId: 'Employee ID already exists.' }));
      } else if (response.message.toLowerCase().includes('password')) {
        setErrors(prev => ({ ...prev, password: 'Weak password. Requirement check failed on backend.' }));
      } else {
        setApiError(response.message || 'Verification or signup request failed.');
      }
    }
  };

  if (success) {
    return (
      <div className="w-full max-w-[480px] bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 shadow-lg shadow-slate-100/60 text-center animate-in scale-in duration-300">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck className="h-10 w-10 text-emerald-600 animate-bounce" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Registration Request Submitted</h2>
        <p className="text-slate-500 mt-3 text-sm leading-relaxed">
          Your account is pending administrator approval. You will receive access once the request is reviewed.
        </p>
        <p className="text-xs text-purple-600 font-semibold mt-6 animate-pulse">
          Redirecting to Login screen in 3 seconds...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[480px] bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 shadow-lg shadow-slate-100/60 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Create Employee Account</h2>
        <p className="text-slate-500 mt-2 text-sm leading-relaxed">
          Register your organization account. Your request will be reviewed by the system administrator before activation.
        </p>
      </div>

      {apiError && (
        <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl mb-6 text-sm font-medium animate-in fade-in duration-200">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Full Name"
          id="name"
          name="name"
          placeholder="Aryan Patel"
          value={formData.name}
          onChange={handleInputChange}
          error={errors.name}
          required
          icon={User}
        />

        <InputField
          label="Email Address"
          id="email"
          name="email"
          type="email"
          placeholder="aryan@example.com"
          value={formData.email}
          onChange={handleInputChange}
          error={errors.email}
          required
          icon={Mail}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Employee ID"
            id="employeeId"
            name="employeeId"
            placeholder="EMP-1008"
            value={formData.employeeId}
            onChange={handleInputChange}
            error={errors.employeeId}
            required
            icon={Hash}
          />

          <InputField
            label="Contact Number"
            id="phone"
            name="phone"
            type="tel"
            placeholder="9876543210"
            value={formData.phone}
            onChange={handleInputChange}
            error={errors.phone}
            required
            icon={Phone}
          />
        </div>

        <DepartmentDropdown
          label="Department"
          id="department"
          name="department"
          value={formData.department}
          onChange={(e) => {
            setFormData(prev => ({ ...prev, department: e.target.value }));
            setErrors(prev => ({ ...prev, department: '' }));
          }}
          error={errors.department}
          required
          icon={Briefcase}
        />

        <div className="space-y-1">
          <PasswordInput
            label="Password"
            id="password"
            name="password"
            placeholder="Enter secure password"
            value={formData.password}
            onChange={handleInputChange}
            error={errors.password}
            required
          />
          <StrengthIndicator password={formData.password} />
        </div>

        <PasswordInput
          label="Confirm Password"
          id="confirmPassword"
          name="confirmPassword"
          placeholder="Verify secure password"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          error={errors.confirmPassword}
          required
        />

        <div className="space-y-1">
          <div className="flex items-start">
            <input
              id="agreeTerms"
              name="agreeTerms"
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => {
                setAgreeTerms(e.target.checked);
                setErrors(prev => ({ ...prev, agreeTerms: '' }));
              }}
              className="mt-1 h-4.5 w-4.5 rounded-sm border-slate-300 text-purple-600 focus:ring-purple-500 cursor-pointer accent-purple-600"
            />
            <label htmlFor="agreeTerms" className="ml-2 block text-xs text-slate-500 cursor-pointer select-none leading-relaxed">
              I agree to the <a href="#terms" className="text-purple-600 font-semibold hover:underline">Terms of Service</a> and <a href="#privacy" className="text-purple-600 font-semibold hover:underline">Privacy Policy</a>.
            </label>
          </div>
          {errors.agreeTerms && (
            <p className="text-xs font-medium text-red-600 animate-in fade-in duration-200">{errors.agreeTerms}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 inline-flex items-center justify-center text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 active:from-purple-800 active:to-indigo-800 rounded-xl shadow-md shadow-purple-200/50 hover:scale-[1.01] active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Creating Account...</span>
            </div>
          ) : (
            <span>Create Account</span>
          )}
        </button>

        <div className="text-center pt-2">
          <p className="text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-600 font-semibold hover:text-purple-700 transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
