export default function SurfaceCard({ children, className = '' }) {
  return (
    <section className={`rounded-[10px] border border-border bg-surface shadow-sm ${className}`}>
      {children}
    </section>
  );
}
