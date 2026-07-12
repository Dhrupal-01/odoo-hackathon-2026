import React, { useState, useEffect } from 'react';
import { fetchMaintenanceLogs, createMaintenanceLog, completeMaintenanceLog } from '../services/maintenanceService';
import { fetchVehicles } from '../services/vehicleService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import { CheckCircle, ArrowRight } from 'lucide-react';

export default function Maintenance() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    vehicleId: '', type: '', description: '', cost: '', startDate: new Date().toISOString().slice(0, 10)
  });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [logsRes, vRes] = await Promise.all([
      fetchMaintenanceLogs(),
      fetchVehicles()
    ]);
    if (logsRes.success) setLogs(logsRes.data);
    if (vRes.success) setVehicles(vRes.data.filter(v => v.status !== 'RETIRED'));
    setLoading(false);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    const res = await createMaintenanceLog({
      vehicleId: Number(form.vehicleId),
      type: form.type,
      description: form.description,
      cost: Number(form.cost) || 0,
      startDate: form.startDate
    });
    if (res.success) {
      toast.success('Maintenance record created — Vehicle status → In Shop');
      setForm({ vehicleId: '', type: '', description: '', cost: '', startDate: new Date().toISOString().slice(0, 10) });
      loadData();
    } else {
      toast.error(res.message);
    }
    setSubmitting(false);
  }

  async function handleComplete(id) {
    const res = await completeMaintenanceLog(id);
    if (res.success) {
      toast.success('Maintenance completed — Vehicle status → Available');
      loadData();
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-text-primary">Maintenance</h1>
        <p className="text-sm text-text-secondary mt-0.5">Log service records and manage vehicle maintenance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Log Service Record Form */}
        {hasRole('FLEET_MANAGER') && (
          <div className="bg-surface border border-border rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Log Service Record</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Vehicle</label>
                <select value={form.vehicleId} onChange={e => setForm(f => ({ ...f, vehicleId: e.target.value }))} required
                  className="w-full px-3 py-2.5 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                  <option value="">Select vehicle...</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.registrationNumber})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Service Type</label>
                <input value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} required placeholder="e.g. Oil Change, Engine Repair"
                  className="w-full px-3 py-2.5 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Cost (₹)</label>
                <input type="number" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} placeholder="0"
                  className="w-full px-3 py-2.5 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Date</label>
                <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
              </div>
              <button type="submit" disabled={submitting}
                className="w-full py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50 text-sm">
                {submitting ? 'Saving...' : 'Save'}
              </button>
            </form>

            {/* Status transition rules */}
            <div className="mt-5 pt-4 border-t border-border space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-success font-semibold">Available</span>
                <span className="text-text-muted">— creating maintenance record —</span>
                <ArrowRight className="w-3 h-3 text-text-muted" />
                <span className="text-warning font-semibold">In Shop</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-warning font-semibold">In Shop</span>
                <span className="text-text-muted">— closing maintenance record —</span>
                <ArrowRight className="w-3 h-3 text-text-muted" />
                <span className="text-success font-semibold">Available</span>
              </div>
              <p className="text-xs text-warning font-medium">
                ⚠ In Shop vehicles are removed from the dispatch pool
              </p>
            </div>
          </div>
        )}

        {/* Right: Service Log Table */}
        <div className={`bg-surface border border-border rounded-xl p-5 ${!hasRole('FLEET_MANAGER') ? 'lg:col-span-2' : ''}`}>
          <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Service Log</h2>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Service</th>
                    <th>Cost</th>
                    <th>Date</th>
                    <th>Status</th>
                    {hasRole('FLEET_MANAGER') && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id}>
                      <td className="font-medium">{log.vehicle?.name || '—'}</td>
                      <td>{log.type}</td>
                      <td>₹{Number(log.cost).toLocaleString()}</td>
                      <td className="text-xs text-text-secondary">{new Date(log.startDate).toLocaleDateString()}</td>
                      <td><StatusBadge status={log.status} /></td>
                      {hasRole('FLEET_MANAGER') && (
                        <td>
                          {log.status === 'ACTIVE' && (
                            <button onClick={() => handleComplete(log.id)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-success transition-colors" title="Complete">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr><td colSpan="6" className="text-center text-text-muted py-12">No maintenance records</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
