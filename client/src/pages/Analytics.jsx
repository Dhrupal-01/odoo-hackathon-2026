import React, { useState, useEffect } from 'react';
import { fetchAnalytics, exportCSV } from '../services/analyticsService';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import { Download, BarChart3, TrendingUp, Fuel, Wrench, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function Analytics() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => { loadAnalytics(); }, []);

  async function loadAnalytics() {
    setLoading(true);
    const res = await fetchAnalytics();
    if (res.success) setData(res.data);
    else toast.error('Failed to load analytics');
    setLoading(false);
  }

  async function handleExportCSV() {
    setExporting(true);
    const res = await exportCSV();
    if (res.success) {
      toast.success('CSV downloaded');
    } else {
      toast.error('Export failed');
    }
    setExporting(false);
  }

  function handleExportPDF() {
    if (!data) return;
    const doc = new jsPDF();
    doc.text('Fleet Analytics Report', 14, 15);
    
    const tableData = data.vehicles.map(v => [
      v.registrationNumber, v.name, v.status,
      v.completedTrips, v.totalDistance, v.fuelEfficiency,
      v.totalOperationalCost, v.totalRevenue,
      v.roi !== null ? `${(v.roi * 100).toFixed(1)}%` : 'N/A'
    ]);

    doc.autoTable({
      startY: 20,
      head: [['Reg No', 'Vehicle', 'Status', 'Trips', 'Dist (km)', 'Fuel Eff (km/L)', 'Op Cost (Rs)', 'Revenue (Rs)', 'ROI']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] }
    });

    doc.save('fleet_analytics.pdf');
    toast.success('PDF downloaded');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) return null;
  const { fleetSummary, vehicles } = data;

  // Compute max for bar widths
  const maxOpCost = Math.max(...vehicles.map(v => v.totalOperationalCost), 1);
  const maxRevenue = Math.max(...vehicles.map(v => v.totalRevenue), 1);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Reports & Analytics</h1>
          <p className="text-sm text-text-secondary mt-0.5">Fleet performance, fuel efficiency, and ROI analysis</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportCSV} disabled={exporting}
            className="flex items-center gap-2 px-4 py-2.5 bg-surface-secondary border border-border text-text-primary rounded-lg text-sm font-semibold hover:bg-border transition-colors disabled:opacity-50">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors">
            <FileText className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Fleet Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-children">
        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-info/10 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-info" />
            </div>
            <p className="text-[11px] font-semibold text-text-muted uppercase">Fleet Utilization</p>
          </div>
          <p className="text-2xl font-bold text-text-primary">{fleetSummary.fleetUtilization}%</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
              <Fuel className="w-4 h-4 text-success" />
            </div>
            <p className="text-[11px] font-semibold text-text-muted uppercase">Avg Fuel Efficiency</p>
          </div>
          <p className="text-2xl font-bold text-text-primary">{fleetSummary.avgFuelEfficiency} <span className="text-sm text-text-muted font-normal">km/L</span></p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-warning/10 flex items-center justify-center">
              <Wrench className="w-4 h-4 text-warning" />
            </div>
            <p className="text-[11px] font-semibold text-text-muted uppercase">Total Op. Cost</p>
          </div>
          <p className="text-2xl font-bold text-text-primary">₹{fleetSummary.totalOperationalCost.toLocaleString()}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <p className="text-[11px] font-semibold text-text-muted uppercase">Total Revenue</p>
          </div>
          <p className="text-2xl font-bold text-text-primary">₹{fleetSummary.totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      {/* Cost Breakdown Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Cost Breakdown (Fleet-wide)</h2>
          <div className="space-y-3">
            {[
              { label: 'Fuel Cost', value: fleetSummary.totalFuelCost, color: '#3b82f6' },
              { label: 'Maintenance Cost', value: fleetSummary.totalMaintenanceCost, color: '#f59e0b' },
              { label: 'Other Expenses', value: fleetSummary.totalExpenses, color: '#8b5cf6' },
            ].map(item => {
              const pct = fleetSummary.totalOperationalCost > 0
                ? ((item.value / fleetSummary.totalOperationalCost) * 100).toFixed(1)
                : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-text-secondary">{item.label}</span>
                    <span className="font-semibold text-text-primary">₹{item.value.toLocaleString()} ({pct}%)</span>
                  </div>
                  <div className="w-full h-3 bg-surface-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: item.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Revenue vs Cost per Vehicle</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {vehicles.map(v => (
              <div key={v.id}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-text-primary">{v.name}</span>
                  <span className="text-text-muted">{v.registrationNumber}</span>
                </div>
                <div className="flex gap-1 items-center">
                  <div className="flex-1 h-2 bg-surface-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${(v.totalRevenue / maxRevenue) * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-success font-semibold w-16 text-right">₹{v.totalRevenue.toLocaleString()}</span>
                </div>
                <div className="flex gap-1 items-center mt-0.5">
                  <div className="flex-1 h-2 bg-surface-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-error transition-all duration-500" style={{ width: `${(v.totalOperationalCost / maxOpCost) * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-error font-semibold w-16 text-right">₹{v.totalOperationalCost.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Per-vehicle table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Vehicle-Level Analytics</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Reg. No</th>
                <th>Status</th>
                <th>Trips</th>
                <th>Distance</th>
                <th>Fuel Eff.</th>
                <th>Fuel Cost</th>
                <th>Maint. Cost</th>
                <th>Op. Cost</th>
                <th>Revenue</th>
                <th>ROI</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map(v => (
                <tr key={v.id}>
                  <td className="font-medium">{v.name}</td>
                  <td className="font-mono text-xs">{v.registrationNumber}</td>
                  <td><StatusBadge status={v.status} size="xs" /></td>
                  <td className="text-center">{v.completedTrips}</td>
                  <td>{v.totalDistance.toLocaleString()} km</td>
                  <td className={`font-semibold ${v.fuelEfficiency >= 5 ? 'text-success' : v.fuelEfficiency >= 2 ? 'text-warning' : 'text-error'}`}>
                    {v.fuelEfficiency} km/L
                  </td>
                  <td>₹{v.totalFuelCost.toLocaleString()}</td>
                  <td>₹{v.totalMaintenanceCost.toLocaleString()}</td>
                  <td>₹{v.totalOperationalCost.toLocaleString()}</td>
                  <td>₹{v.totalRevenue.toLocaleString()}</td>
                  <td className={`font-semibold ${v.roi !== null && v.roi >= 0 ? 'text-success' : 'text-error'}`}>
                    {v.roi !== null ? `${(v.roi * 100).toFixed(1)}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
