import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export default function KPICard({
  title,
  value,
  trend,
  trendDirection,
  icon: Icon,
  loading = false
}) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs animate-pulse">
        <div className="flex justify-between items-start mb-4">
          <div className="h-4 bg-slate-200 rounded-md w-2/3" />
          <div className="h-8 w-8 bg-slate-200 rounded-lg" />
        </div>
        <div className="h-7 bg-slate-200 rounded-md w-1/2 mb-3" />
        <div className="h-4 bg-slate-200 rounded-md w-1/3" />
      </div>
    );
  }

  const isTrendUp = trendDirection === 'up';
  const isTrendDown = trendDirection === 'down';
  const isTrendNeutral = trendDirection === 'neutral';

  let trendColor = 'text-slate-500 bg-slate-50';
  if (isTrendUp) {
    // If it's a negative metric like Maintenance or Pending Trips, down trend can be good, 
    // but standard positive trend uses green, negative uses red.
    const isNegativeMetric = title.toLowerCase().includes('maintenance') || title.toLowerCase().includes('pending');
    trendColor = isNegativeMetric ? 'text-rose-600 bg-rose-50' : 'text-emerald-600 bg-emerald-50';
  } else if (isTrendDown) {
    const isNegativeMetric = title.toLowerCase().includes('maintenance') || title.toLowerCase().includes('pending');
    trendColor = isNegativeMetric ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50';
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all duration-200 group">
      <div className="flex justify-between items-start mb-2">
        <span className="text-sm font-medium text-slate-500 group-hover:text-slate-600 transition-colors">
          {title}
        </span>
        {Icon && (
          <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500 group-hover:bg-purple-50 group-hover:text-purple-600 transition-all duration-200">
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 mt-1">
        <span className="text-2xl font-bold text-slate-900 tracking-tight">
          {value}
        </span>
      </div>

      <div className="flex items-center gap-1.5 mt-3">
        <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${trendColor}`}>
          {isTrendUp && <ArrowUpRight className="h-3 w-3" />}
          {isTrendDown && <ArrowDownRight className="h-3 w-3" />}
          {isTrendNeutral && <Minus className="h-3 w-3" />}
          {Math.abs(trend)}%
        </span>
        <span className="text-xs text-slate-400 font-medium">vs last month</span>
      </div>
    </div>
  );
}
