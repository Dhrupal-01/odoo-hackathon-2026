/** FormField – labeled input/select/textarea with error display */
export default function FormField({
  label,
  id,
  error,
  required,
  hint,
  children,
  className = '',
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="text-xs text-red-600 font-medium" role="alert">
          {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

/** Shared input styling */
export const inputClass =
  'w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 placeholder-slate-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-200 ' +
  'disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed';

export const errorInputClass =
  'w-full px-3 py-2.5 text-sm rounded-lg border border-red-400 bg-white text-slate-900 placeholder-slate-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all duration-200';
