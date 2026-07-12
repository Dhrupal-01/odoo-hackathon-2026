import { AlertTriangle, Wrench, Clock, CheckCircle, BellRing } from 'lucide-react';

export default function NotificationPanel({ notifications, loading }) {
  const iconMap = {
    warning: { icon: AlertTriangle, color: 'text-amber-600 bg-amber-50 border-amber-100' },
    info: { icon: Wrench, color: 'text-purple-600 bg-purple-50 border-purple-100' },
    dispatch: { icon: Clock, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
    success: { icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' }
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs animate-pulse">
        <div className="h-5 bg-slate-200 rounded-md w-1/3 mb-6" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="h-8 w-8 bg-slate-200 rounded-lg shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-slate-200 rounded-md w-5/6" />
                <div className="h-3 bg-slate-200 rounded-md w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between mb-0.5">
        <h3 className="text-base font-semibold text-slate-800">Operational Alerts</h3>
        <span className="h-2 w-2 rounded-full bg-purple-500 animate-ping" />
      </div>
      <p className="text-xs text-slate-500 mb-6">Real-time issues requiring coordinator attention</p>

      <div className="space-y-4 flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
            <BellRing className="h-8 w-8 text-slate-300 mb-2" />
            <p className="text-sm font-medium">All systems operational</p>
            <p className="text-xs text-slate-400">No alerts at this moment</p>
          </div>
        ) : (
          notifications.map((notif) => {
            const config = iconMap[notif.type] || { icon: BellRing, color: 'text-slate-600 bg-slate-50 border-slate-100' };
            const Icon = config.icon;
            return (
              <div 
                key={notif.id} 
                className="flex gap-3.5 p-3 rounded-lg border border-slate-50 hover:bg-slate-50/50 hover:border-slate-100 transition-all duration-200"
              >
                <div className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${config.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 leading-snug font-medium break-words">
                    {notif.message}
                  </p>
                  <span className="text-xxs font-semibold text-slate-400 mt-1 block">
                    {notif.time}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
