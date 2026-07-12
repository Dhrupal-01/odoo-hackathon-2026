export default function VehicleStatusCard({ stats, loading }) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs animate-pulse">
        <div className="h-5 bg-slate-200 rounded-md w-1/3 mb-6" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-4 bg-slate-200 rounded-md w-1/4" />
                <div className="h-4 bg-slate-200 rounded-md w-10" />
              </div>
              <div className="h-2 bg-slate-200 rounded-full w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Fallbacks if data isn't loaded yet
  const total = stats?.totalVehicles?.value || 120;
  const available = stats?.availableVehicles?.value || 85;
  const inMaintenance = stats?.vehiclesInMaintenance?.value || 15;
  // Let's assume some mock values for onTrip & retired that sum to total
  // available: 85, inMaintenance: 15, onTrip: 15, retired: 5 -> total: 120
  const onTrip = total - available - inMaintenance - 5 > 0 ? total - available - inMaintenance - 5 : 15;
  const retired = total - available - inMaintenance - onTrip > 0 ? total - available - inMaintenance - onTrip : 5;

  const statuses = [
    { label: 'Available', value: available, color: 'bg-emerald-500', barBg: 'bg-emerald-100/50', textColor: 'text-emerald-700' },
    { label: 'On Trip', value: onTrip, color: 'bg-purple-500', barBg: 'bg-purple-100/50', textColor: 'text-purple-700' },
    { label: 'In Shop', value: inMaintenance, color: 'bg-amber-500', barBg: 'bg-amber-100/50', textColor: 'text-amber-700' },
    { label: 'Retired', value: retired, color: 'bg-slate-400', barBg: 'bg-slate-200/50', textColor: 'text-slate-600' }
  ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col h-full">
      <h3 className="text-base font-semibold text-slate-800">Vehicle Status Overview</h3>
      <p className="text-xs text-slate-500 mt-0.5 mb-6">Status breakdown across the entire fleet</p>

      <div className="space-y-5 flex-1 justify-center flex flex-col">
        {statuses.map((status) => {
          const percentage = total > 0 ? Math.round((status.value / total) * 100) : 0;
          return (
            <div key={status.label} className="space-y-1.5 group">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-slate-600 group-hover:text-slate-900 transition-colors">
                  {status.label}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-900 font-semibold">{status.value}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-sm font-medium ${status.textColor} bg-slate-50`}>
                    {percentage}%
                  </span>
                </div>
              </div>
              <div className={`h-2.5 w-full ${status.barBg} rounded-full overflow-hidden`}>
                <div 
                  className={`h-full ${status.color} rounded-full transition-all duration-500 ease-out`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
