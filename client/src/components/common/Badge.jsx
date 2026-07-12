/**
 * Badge – colored status pill for VehicleStatus, DriverStatus, TripStatus, MaintenanceStatus, etc.
 */

const CONFIGS = {
  // Vehicle statuses
  AVAILABLE:  { label: 'Available',    styles: 'bg-green-50 text-green-700 border-green-200',   dot: 'bg-green-500' },
  ON_TRIP:    { label: 'On Trip',      styles: 'bg-blue-50 text-blue-700 border-blue-200',      dot: 'bg-blue-500' },
  IN_SHOP:    { label: 'In Shop',      styles: 'bg-amber-50 text-amber-700 border-amber-200',   dot: 'bg-amber-500' },
  RETIRED:    { label: 'Retired',      styles: 'bg-slate-100 text-slate-500 border-slate-200',  dot: 'bg-slate-400' },

  // Driver statuses
  OFF_DUTY:   { label: 'Off Duty',     styles: 'bg-slate-100 text-slate-500 border-slate-200',  dot: 'bg-slate-400' },
  SUSPENDED:  { label: 'Suspended',   styles: 'bg-red-50 text-red-700 border-red-200',          dot: 'bg-red-500' },

  // Trip statuses
  DRAFT:      { label: 'Draft',        styles: 'bg-slate-100 text-slate-600 border-slate-200',  dot: 'bg-slate-400' },
  DISPATCHED: { label: 'Dispatched',  styles: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-500' },
  COMPLETED:  { label: 'Completed',   styles: 'bg-green-50 text-green-700 border-green-200',   dot: 'bg-green-500' },
  CANCELLED:  { label: 'Cancelled',   styles: 'bg-red-50 text-red-700 border-red-200',         dot: 'bg-red-500' },

  // Maintenance statuses
  ACTIVE:     { label: 'Active',       styles: 'bg-amber-50 text-amber-700 border-amber-200',   dot: 'bg-amber-500' },

  // License expiry warnings
  EXPIRED:    { label: 'Expired',      styles: 'bg-red-50 text-red-700 border-red-200',         dot: 'bg-red-500' },
  EXPIRING:   { label: 'Expiring Soon', styles: 'bg-amber-50 text-amber-700 border-amber-200',  dot: 'bg-amber-500' },
};

export default function Badge({ status, label: overrideLabel, className = '' }) {
  const key = (status || '').toUpperCase();
  const config = CONFIGS[key] || {
    label: status || 'Unknown',
    styles: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.styles} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {overrideLabel || config.label}
    </span>
  );
}
