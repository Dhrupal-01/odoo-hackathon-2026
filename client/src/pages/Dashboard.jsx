import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { fetchDashboardSummary } from '../services/dashboardService';
import { fetchTrips } from '../services/tripService';
import KPICard from '../components/common/KPICard';
import StatusBadge from '../components/common/StatusBadge';
import {
  Truck, TruckIcon, Wrench, Route, Clock, Users, Gauge
} from 'lucide-react';

export default function Dashboard() {
  const { searchValue } = useOutletContext();
  const [summary, setSummary] = useState(null);
  const [recentTrips, setRecentTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', region: '' });

  useEffect(() => {
    loadData();
  }, [filters]);

  async function loadData() {
    setLoading(true);
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.status) params.status = filters.status;
    if (filters.region) params.region = filters.region;

    const [summaryRes, tripsRes] = await Promise.all([
      fetchDashboardSummary(params),
      fetchTrips({})
    ]);

    if (summaryRes.success) setSummary(summaryRes.data);
    if (tripsRes.success) setRecentTrips(tripsRes.data.slice(0, 5));
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const kpis = summary ? [
    { label: 'Active Vehicles', value: summary.activeVehicles, icon: Truck, color: 'primary' },
    { label: 'Available Vehicles', value: summary.availableVehicles, icon: TruckIcon, color: 'success' },
    { label: 'Vehicles in Maintenance', value: summary.vehiclesInMaintenance, icon: Wrench, color: 'warning' },
    { label: 'Active Trips', value: summary.activeTrips, icon: Route, color: 'info' },
    { label: 'Pending Trips', value: summary.pendingTrips, icon: Clock, color: 'warning' },
    { label: 'Drivers On Duty', value: summary.driversOnDuty, icon: Users, color: 'primary' },
    { label: 'Fleet Utilization', value: `${summary.fleetUtilizationPercentage}`, icon: Gauge, color: 'success', suffix: '%' },
  ] : [];

  // Vehicle status breakdown for bar chart
  const vehicleStatusData = summary ? [
    { label: 'Available', count: summary.availableVehicles, color: '#22c55e' },
    { label: 'On Trip', count: summary.activeTrips, color: '#3b82f6' },
    { label: 'In Shop', count: summary.vehiclesInMaintenance, color: '#f97316' },
  ] : [];

  const totalForBar = vehicleStatusData.reduce((s, d) => s + d.count, 0) || 1;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page title */}
      <div>
        <h1 className="text-xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-sm text-text-secondary mt-0.5">Fleet operations overview</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={filters.type}
          onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
          className="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary/20 focus:outline-none"
        >
          <option value="">Vehicle Type: All</option>
          <option value="Standard">Standard</option>
          <option value="Van">Van</option>
          <option value="Truck">Truck</option>
        </select>

        <select
          value={filters.status}
          onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          className="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary/20 focus:outline-none"
        >
          <option value="">Status: All</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="IN_SHOP">In Shop</option>
        </select>

        <select
          value={filters.region}
          onChange={e => setFilters(f => ({ ...f, region: e.target.value }))}
          className="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary/20 focus:outline-none"
        >
          <option value="">Region: All</option>
          <option value="NA">NA</option>
          <option value="EU">EU</option>
          <option value="APAC">APAC</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 stagger-children">
        {kpis.map(kpi => (
          <KPICard key={kpi.label} {...kpi} />
        ))}
      </div>

      {/* Two-column layout: Recent Trips + Vehicle Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Trips */}
        <div className="lg:col-span-2 bg-surface border border-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Recent Trips</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Trip</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Status</th>
                <th>ETA</th>
              </tr>
            </thead>
            <tbody>
              {recentTrips.map(trip => (
                <tr key={trip.id}>
                  <td className="font-mono text-xs">{trip.tripNumber}</td>
                  <td>{trip.vehicle?.name || '—'}</td>
                  <td>{trip.driver?.name || '—'}</td>
                  <td><StatusBadge status={trip.status} size="xs" /></td>
                  <td className="text-text-muted text-xs">
                    {trip.status === 'DISPATCHED' ? 'In transit' : '—'}
                  </td>
                </tr>
              ))}
              {recentTrips.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-text-muted py-8">No trips found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Vehicle Status */}
        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Vehicle Status</h2>
          <div className="space-y-4">
            {vehicleStatusData.map(item => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-text-secondary">{item.label}</span>
                  <span className="font-semibold text-text-primary">{item.count}</span>
                </div>
                <div className="w-full h-2.5 bg-surface-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(item.count / totalForBar) * 100}%`,
                      backgroundColor: item.color,
                      minWidth: item.count > 0 ? '8px' : '0'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Operational Cost */}
          {summary && (
            <div className="mt-6 pt-4 border-t border-border">
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Total Operational Cost</p>
              <p className="text-lg font-bold text-text-primary">
                ₹{Number(summary.totalOperationalCost || 0).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
