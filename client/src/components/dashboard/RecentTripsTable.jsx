export default function RecentTripsTable({ trips, loading }) {
  const statusStyles = {
    Draft: 'bg-slate-100 text-slate-700 border-slate-200',
    Dispatched: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-100'
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <div className="h-5 bg-slate-200 rounded-md w-1/4 animate-pulse" />
        </div>
        <div className="divide-y divide-slate-100">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="px-6 py-4 flex gap-4 animate-pulse">
              <div className="h-4 bg-slate-200 rounded-md flex-1" />
              <div className="h-4 bg-slate-200 rounded-md flex-1" />
              <div className="h-4 bg-slate-200 rounded-md flex-1" />
              <div className="h-4 bg-slate-200 rounded-md flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-xs flex flex-col h-full">
      <div className="px-6 py-4.5 border-b border-slate-100">
        <h3 className="text-base font-semibold text-slate-800">Recent Trips</h3>
        <p className="text-xs text-slate-500 mt-0.5">Real-time status updates of active operations</p>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 text-xs font-semibold uppercase tracking-wider">
              <th className="px-6 py-3">Trip ID</th>
              <th className="px-6 py-3">Vehicle</th>
              <th className="px-6 py-3">Driver</th>
              <th className="px-6 py-3">Distance</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {trips.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-slate-400 font-medium">
                  No recent trips found.
                </td>
              </tr>
            ) : (
              trips.map((trip) => (
                <tr 
                  key={trip.id} 
                  className="hover:bg-slate-50/80 transition-colors duration-150 group"
                >
                  <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-xs">
                    {trip.id}
                  </td>
                  <td className="px-6 py-4 text-slate-600 truncate max-w-[200px]">
                    {trip.vehicle}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {trip.driver}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {trip.distance}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${
                      statusStyles[trip.status] || 'bg-slate-100 text-slate-700'
                    }`}>
                      {trip.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
