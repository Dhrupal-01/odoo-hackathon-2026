export default function SelectInput({ className = '', children, ...props }) {
  return (
    <select
      className={`min-h-[44px] w-full rounded-[10px] border border-border bg-surface px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
