import { AlertTriangle, CheckCircle2, CircleDot, PauseCircle, Truck, XCircle } from 'lucide-react';

const STATUS_MAP = {
  available: {
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dotClassName: 'bg-emerald-500',
    icon: CheckCircle2
  },
  connected: {
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dotClassName: 'bg-emerald-500',
    icon: CheckCircle2
  },
  healthy: {
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dotClassName: 'bg-emerald-500',
    icon: CheckCircle2
  },
  success: {
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dotClassName: 'bg-emerald-500',
    icon: CheckCircle2
  },
  on_trip: {
    className: 'border-slate-300 bg-slate-100 text-slate-800',
    dotClassName: 'bg-slate-500',
    icon: Truck
  },
  dispatched: {
    className: 'border-slate-300 bg-slate-100 text-slate-800',
    dotClassName: 'bg-slate-500',
    icon: Truck
  },
  in_shop: {
    className: 'border-amber-200 bg-amber-50 text-amber-900',
    dotClassName: 'bg-amber-500',
    icon: AlertTriangle
  },
  checking: {
    className: 'border-amber-200 bg-amber-50 text-amber-900',
    dotClassName: 'bg-amber-500',
    icon: AlertTriangle
  },
  loading: {
    className: 'border-amber-200 bg-amber-50 text-amber-900',
    dotClassName: 'bg-amber-500',
    icon: AlertTriangle
  },
  draft: {
    className: 'border-stone-200 bg-stone-100 text-stone-700',
    dotClassName: 'bg-stone-400',
    icon: CircleDot
  },
  off_duty: {
    className: 'border-stone-200 bg-stone-100 text-stone-700',
    dotClassName: 'bg-stone-400',
    icon: PauseCircle
  },
  completed: {
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dotClassName: 'bg-emerald-500',
    icon: CheckCircle2
  },
  retired: {
    className: 'border-stone-200 bg-stone-100 text-stone-700',
    dotClassName: 'bg-stone-400',
    icon: PauseCircle
  },
  suspended: {
    className: 'border-red-200 bg-red-50 text-red-800',
    dotClassName: 'bg-red-500',
    icon: XCircle
  },
  unavailable: {
    className: 'border-red-200 bg-red-50 text-red-800',
    dotClassName: 'bg-red-500',
    icon: XCircle
  },
  error: {
    className: 'border-red-200 bg-red-50 text-red-800',
    dotClassName: 'bg-red-500',
    icon: XCircle
  },
  failed: {
    className: 'border-red-200 bg-red-50 text-red-800',
    dotClassName: 'bg-red-500',
    icon: XCircle
  },
  cancelled: {
    className: 'border-stone-200 bg-stone-100 text-stone-700',
    dotClassName: 'bg-stone-400',
    icon: PauseCircle
  }
};

function normalizeStatus(status) {
  return String(status || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
}

export default function StatusBadge({ status, label }) {
  const normalizedStatus = normalizeStatus(status);
  const config = STATUS_MAP[normalizedStatus] || {
    className: 'border-stone-200 bg-stone-100 text-stone-700',
    dotClassName: 'bg-stone-400',
    icon: CircleDot
  };
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${config.className}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span className={`h-1.5 w-1.5 rounded-full ${config.dotClassName}`} aria-hidden="true" />
      {label || status || 'Unknown'}
    </span>
  );
}
