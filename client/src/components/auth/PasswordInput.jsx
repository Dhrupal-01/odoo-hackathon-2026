import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import InputField from './InputField';

export default function PasswordInput({
  label,
  id,
  placeholder,
  value,
  onChange,
  error,
  required = false,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);

  const toggleVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="relative w-full">
      <InputField
        label={label}
        id={id}
        type={showPassword ? 'text' : 'password'}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        error={error}
        required={required}
        icon={Lock}
        {...props}
      />
      
      {/* Eye icon overlay button */}
      <button
        type="button"
        onClick={toggleVisibility}
        className="absolute right-3.5 top-[38px] -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-hidden"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        {showPassword ? (
          <EyeOff className="h-4.5 w-4.5" />
        ) : (
          <Eye className="h-4.5 w-4.5" />
        )}
      </button>
    </div>
  );
}
