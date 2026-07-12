import { Mail, Lock } from 'lucide-react';

export default function InputField({
  label,
  id,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  icon: Icon,
  ...props
}) {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label 
          htmlFor={id} 
          className="block text-xs font-semibold text-slate-700 tracking-wide uppercase"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
        
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full py-2.5 bg-white text-slate-900 border rounded-lg text-sm transition-all duration-200 focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 ${
            Icon ? 'pl-11' : 'pl-4.5'
          } pr-4.5 ${
            error 
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' 
              : 'border-slate-200 hover:border-slate-300'
          }`}
          {...props}
        />
      </div>

      {error && (
        <p 
          id={`${id}-error`} 
          className="text-xs font-medium text-red-600 animate-in fade-in duration-200"
        >
          {error}
        </p>
      )}
    </div>
  );
}
