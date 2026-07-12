import SurfaceCard from './SurfaceCard';

export default function KpiCard({ label, value, description, icon: Icon }) {
  return (
    <SurfaceCard className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text-secondary">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">{value}</p>
          {description ? (
            <p className="mt-2 text-sm text-text-secondary">{description}</p>
          ) : null}
        </div>
        {Icon ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-primary-soft text-primary">
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
    </SurfaceCard>
  );
}
