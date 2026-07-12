import { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Badge from '../components/common/Badge';
import { getDashboardStats } from '../services/dashboardService';
import { getVehicles } from '../services/vehicleService';
import { getDrivers } from '../services/driverService';
import { getTrips } from '../services/tripService';
import { BarChart3, Truck, Users, Route, Download, TrendingUp, RefreshCw, Loader2 } from 'lucide-react';

function UtilizationBar({ label, value, max, color = 'bg-purple-600' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="font-bold text-slate-800">{value} / {max}</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function exportCSV(data, filename) {
  if (!data || data.length === 0) return;
  const keys = Object.keys(data[0]);
  const header = keys.join(',');
  const rows = data.map((row) =>
    keys.map((k) => {
      const v = row[k];
      return typeof v === 'string' && v.includes(',') ? `"${v}"` : v ?? '';
    }).join(',')
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    const [sRes, vRes, dRes, tRes] = await Promise.all([
      getDashboardStats(),
      getVehicles(),
      getDrivers(),
      getTrips(),
    ]);
    if (sRes.success) setStats(sRes.data);
    if (vRes.success) setVehicles(vRes.data);
    if (dRes.success) setDrivers(dRes.data);
    if (tRes.success) setTrips(tRes.data);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const vehicleStatusCounts = vehicles.reduce((acc, v) => {
    acc[v.status] = (acc[v.status] || 0) + 1;
    return acc;
  }, {});

  const driverStatusCounts = drivers.reduce((acc, d) => {
    acc[d.status] = (acc[d.status] || 0) + 1;
    return acc;
  }, {});

  const tripStatusCounts = trips.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  const completedTrips = trips.filter((t) => t.status === 'COMPLETED');
  const totalRevenue = completedTrips.reduce((sum, t) => sum + Number(t.revenue || 0), 0);

  const exportVehiclesCSV = () => {
    exportCSV(vehicles.map((v) => ({
      ID: v.id,
      Name: v.name,
      Registration: v.registrationNumber,
      Type: v.type || '',
      Region: v.region || '',
      MaxLoadCapacity: v.maximumLoadCapacity,
      Odometer: v.odometer,
      Status: v.status,
    })), 'transitops_vehicles.csv');
  };

  const exportDriversCSV = () => {
    exportCSV(drivers.map((d) => ({
      ID: d.id,
      Name: d.name,
      LicenseNumber: d.licenseNumber,
      LicenseCategory: d.licenseCategory || '',
      LicenseExpiry: d.licenseExpiryDate ? new Date(d.licenseExpiryDate).toISOString().split('T')[0] : '',
      SafetyScore: d.safetyScore,
      Status: d.status,
      Region: d.region || '',
    })), 'transitops_drivers.csv');
  };

  const exportTripsCSV = () => {
    exportCSV(trips.map((t) => ({
      TripNumber: t.tripNumber,
      Source: t.source,
      Destination: t.destination,
      Vehicle: t.vehicle?.name || '',
      Driver: t.driver?.name || '',
      CargoWeight: t.cargoWeight,
      PlannedDistance: t.plannedDistance,
      ActualDistance: t.actualDistance || '',
      Revenue: t.revenue,
      Status: t.status,
    })), 'transitops_trips.csv');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64 gap-3 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-sm font-medium">Loading report data...</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-violet-200">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Analytics & Reports</h1>
              <p className="text-sm text-slate-500 mt-0.5">Operational performance overview</p>
            </div>
          </div>
          <button onClick={() => fetchAll(true)} disabled={refreshing}
            className="p-2.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Vehicles', value: vehicles.length, icon: Truck, color: 'text-purple-700', bg: 'bg-purple-50' },
            { label: 'Total Drivers', value: drivers.length, icon: Users, color: 'text-blue-700', bg: 'bg-blue-50' },
            { label: 'Total Trips', value: trips.length, icon: Route, color: 'text-indigo-700', bg: 'bg-indigo-50' },
            { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: TrendingUp, color: 'text-green-700', bg: 'bg-green-50' },
          ].map((kpi) => (
            <div key={kpi.label} className={`${kpi.bg} border border-slate-200/80 rounded-xl p-5 shadow-xs`}>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{kpi.label}</p>
              <p className={`text-2xl font-bold mt-1 ${kpi.color}`}>{kpi.value}</p>
            </div>
          ))}
        </div>

        {/* Fleet Utilization */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-slate-900">Fleet Status Breakdown</h2>
              <button onClick={exportVehiclesCSV} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-purple-700 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-purple-50 transition-colors">
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries({ AVAILABLE: 'bg-green-500', ON_TRIP: 'bg-blue-500', IN_SHOP: 'bg-amber-500', RETIRED: 'bg-slate-400' }).map(([status, color]) => (
                <UtilizationBar
                  key={status}
                  label={status.replace('_', ' ')}
                  value={vehicleStatusCounts[status] || 0}
                  max={Math.max(vehicles.length, 1)}
                  color={color}
                />
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-slate-900">Trip Status Breakdown</h2>
              <button onClick={exportTripsCSV} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-700 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-indigo-50 transition-colors">
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries({ DRAFT: 'bg-slate-400', DISPATCHED: 'bg-indigo-500', COMPLETED: 'bg-green-500', CANCELLED: 'bg-red-500' }).map(([status, color]) => (
                <UtilizationBar
                  key={status}
                  label={status}
                  value={tripStatusCounts[status] || 0}
                  max={Math.max(trips.length, 1)}
                  color={color}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Vehicles Table */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900 flex items-center gap-2"><Truck className="h-4 w-4 text-purple-600" />Fleet Register</h2>
            <button onClick={exportVehiclesCSV} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-purple-700 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-purple-50 transition-colors">
              <Download className="h-3.5 w-3.5" />Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Vehicle</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Reg. No.</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Type</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Region</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Odometer</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
              </tr></thead>
              <tbody>
                {vehicles.slice(0, 8).map((v) => (
                  <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{v.name}</td>
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{v.registrationNumber}</td>
                    <td className="px-4 py-3 text-slate-500">{v.type || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{v.region || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{Number(v.odometer).toLocaleString()} km</td>
                    <td className="px-4 py-3"><Badge status={v.status} /></td>
                  </tr>
                ))}
                {vehicles.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-8 text-slate-400 text-sm">No vehicle data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Driver table */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900 flex items-center gap-2"><Users className="h-4 w-4 text-blue-600" />Driver Report</h2>
            <button onClick={exportDriversCSV} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-blue-50 transition-colors">
              <Download className="h-3.5 w-3.5" />Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Driver</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">License</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Expiry</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Safety</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
              </tr></thead>
              <tbody>
                {drivers.slice(0, 8).map((d) => (
                  <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{d.name}</td>
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{d.licenseNumber}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{d.licenseExpiryDate ? new Date(d.licenseExpiryDate).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 bg-slate-100 rounded-full"><div className={`h-full rounded-full ${d.safetyScore >= 80 ? 'bg-green-500' : 'bg-amber-500'}`} style={{ width: `${d.safetyScore}%` }} /></div>
                        <span className="text-xs font-bold">{d.safetyScore}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge status={d.status} /></td>
                  </tr>
                ))}
                {drivers.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-8 text-slate-400 text-sm">No driver data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
