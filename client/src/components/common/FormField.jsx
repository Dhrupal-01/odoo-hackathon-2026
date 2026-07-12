export default function FormField({
  id,
  label,
  error,
  required = false,
  hint,
  children
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-text-primary">
        {label}
        {required ? <span className="ml-1 text-error">*</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p className="mt-2 text-xs text-text-secondary">{hint}</p>
      ) : null}
      {error ? (
        <p className="mt-2 text-sm text-error">{error}</p>
      ) : null}
    </div>
  );
}
