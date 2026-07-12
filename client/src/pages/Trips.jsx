import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { fetchTrips, createTrip, dispatchTrip, completeTrip, cancelTrip } from '../services/tripService';
import { fetchDispatchEligibleVehicles } from '../services/vehicleService';
import { fetchDispatchEligibleDrivers } from '../services/driverService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { Plus, Play, CheckCircle, XCircle, BarChart3 } from 'lucide-react';

const emptyForm = {
  source: '', destination: '', vehicleId: '', driverId: '',
  cargoWeight: '', plannedDistance: '', revenue: ''
};

export default function Trips() {
  const { searchValue } = useOutletContext();
  const { hasRole } = useAuth();
  const toast = useToast();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [completeModal, setCompleteModal] = useState(null);
  const [analyticsModal, setAnalyticsModal] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [completeForm, setCompleteForm] = useState({ actualDistance: '', finalOdometer: '', revenue: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadTrips(); }, [statusFilter]);

  async function loadTrips() {
    setLoading(true);
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (searchValue) params.search = searchValue;
    const res = await fetchTrips(params);
    if (res.success) setTrips(res.data);
    setLoading(false);
  }

  useEffect(() => {
    const timeout = setTimeout(loadTrips, 300);
    return () => clearTimeout(timeout);
  }, [searchValue]);

  async function openCreate() {
    setForm(emptyForm);
    const [vRes, dRes] = await Promise.all([
      fetchDispatchEligibleVehicles(),
      fetchDispatchEligibleDrivers()
    ]);
    if (vRes.success) setVehicles(vRes.data);
    if (dRes.success) setDrivers(dRes.data);
    setModalOpen(true);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    const res = await createTrip({
      ...form,
      vehicleId: Number(form.vehicleId),
      driverId: Number(form.driverId),
      cargoWeight: Number(form.cargoWeight),
      plannedDistance: Number(form.plannedDistance)
    });
    if (res.success) {
      toast.success('Trip created as Draft');
      setModalOpen(false);
      loadTrips();
    } else {
      toast.error(res.message);
    }
    setSubmitting(false);
  }

  async function handleDispatch(id) {
    const res = await dispatchTrip(id);
    if (res.success) {
      toast.success('Trip dispatched — vehicle & driver status → On Trip');
      loadTrips();
    } else {
      toast.error(res.message);
    }
  }

  async function handleComplete(id) {
    setSubmitting(true);
    const payload = {};
    if (completeForm.actualDistance) payload.actualDistance = Number(completeForm.actualDistance);
    if (completeForm.finalOdometer) payload.finalOdometer = Number(completeForm.finalOdometer);
    if (completeForm.revenue) payload.revenue = Number(completeForm.revenue);
    const res = await completeTrip(id, payload);
    if (res.success) {
      toast.success('Trip completed — vehicle & driver status → Available');
      setCompleteModal(null);
      loadTrips();
    } else {
      toast.error(res.message);
    }
    setSubmitting(false);
  }

  async function handleCancel(id) {
    if (!confirm('Cancel this trip?')) return;
    const res = await cancelTrip(id);
    if (res.success) {
      toast.success('Trip cancelled');
      loadTrips();
    } else {
      toast.error(res.message);
    }
  }

  const statusTabs = ['', 'DRAFT', 'DISPATCHED', 'COMPLETED', 'CANCELLED'];
  const statusLabels = ['All', 'Draft', 'Dispatched', 'Completed', 'Cancelled'];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Trip Management</h1>
          <p className="text-sm text-text-secondary mt-0.5">Create, dispatch, and manage trips</p>
        </div>
        {hasRole('DISPATCHER') && (
          <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors">
            <Plus className="w-4 h-4" /> Create Trip
          </button>
        )}
      </div>

      {/* Status Tabs */}
      <div className="flex gap-1 bg-surface-secondary rounded-lg p-1 w-fit">
        {statusTabs.map((s, i) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              statusFilter === s ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >{statusLabels[i]}</button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Trip #</th>
                  <th>Source</th>
                  <th>Destination</th>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Cargo (kg)</th>
                  <th>Distance</th>
                  <th>Status</th>
                  {hasRole('DISPATCHER') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {trips.map(t => (
                  <tr key={t.id}>
                    <td className="font-mono text-xs font-semibold">{t.tripNumber}</td>
                    <td>{t.source}</td>
                    <td>{t.destination}</td>
                    <td>{t.vehicle?.name || '—'}</td>
                    <td>{t.driver?.name || '—'}</td>
                    <td>{Number(t.cargoWeight).toLocaleString()}</td>
                    <td>{Number(t.plannedDistance)} km</td>
                    <td><StatusBadge status={t.status} /></td>
                    {hasRole('DISPATCHER') && (
                      <td>
                        <div className="flex items-center gap-1">
                          {t.status === 'DRAFT' && (
                            <button onClick={() => handleDispatch(t.id)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-success transition-colors" title="Dispatch">
                              <Play className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {t.status === 'DISPATCHED' && (
                            <button onClick={() => { setCompleteModal(t); setCompleteForm({ actualDistance: '', finalOdometer: '', revenue: '' }); }} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-success transition-colors" title="Complete">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {(t.status === 'DRAFT' || t.status === 'DISPATCHED') && (
                            <button onClick={() => handleCancel(t.id)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-error transition-colors" title="Cancel">
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {t.status === 'COMPLETED' && (
                            <button onClick={() => setAnalyticsModal(t)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-primary transition-colors" title="View Trip Analytics">
                              <BarChart3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {trips.length === 0 && (
                  <tr><td colSpan="9" className="text-center text-text-muted py-12">No trips found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Trip Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Trip" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Source</label>
              <input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} required placeholder="e.g. Warehouse A"
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Destination</label>
              <input value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} required placeholder="e.g. Site X"
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Vehicle (Available only)</label>
              <select value={form.vehicleId} onChange={e => setForm(f => ({ ...f, vehicleId: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="">Select vehicle...</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.name} ({v.registrationNumber}) — {Number(v.maximumLoadCapacity)} kg</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Driver (Available only)</label>
              <select value={form.driverId} onChange={e => setForm(f => ({ ...f, driverId: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="">Select driver...</option>
                {drivers.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.licenseNumber})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Cargo Weight (kg)</label>
              <input type="number" value={form.cargoWeight} onChange={e => setForm(f => ({ ...f, cargoWeight: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Planned Distance (km)</label>
              <input type="number" value={form.plannedDistance} onChange={e => setForm(f => ({ ...f, plannedDistance: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
          </div>
          <p className="text-xs text-warning">⚠ Cargo weight must not exceed vehicle's max load capacity</p>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-text-secondary border border-border rounded-lg hover:bg-surface-secondary transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-6 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50">
              {submitting ? 'Creating...' : 'Create Trip'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Trip Modal */}
      <Modal isOpen={!!completeModal} onClose={() => setCompleteModal(null)} title={`Complete Trip ${completeModal?.tripNumber || ''}`}>
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">Enter final trip details. Vehicle and driver will be marked as Available.</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Actual Distance (km)</label>
              <input type="number" value={completeForm.actualDistance} onChange={e => setCompleteForm(f => ({ ...f, actualDistance: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Final Odometer</label>
              <input type="number" value={completeForm.finalOdometer} onChange={e => setCompleteForm(f => ({ ...f, finalOdometer: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Revenue (₹)</label>
              <input type="number" value={completeForm.revenue} onChange={e => setCompleteForm(f => ({ ...f, revenue: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setCompleteModal(null)} className="px-4 py-2 text-sm font-medium text-text-secondary border border-border rounded-lg hover:bg-surface-secondary transition-colors">Cancel</button>
            <button onClick={() => handleComplete(completeModal.id)} disabled={submitting} className="px-6 py-2 bg-success text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-colors disabled:opacity-50">
              {submitting ? 'Completing...' : 'Mark Complete'}
            </button>
          </div>
        </div>
      </Modal>
      {/* Trip Analytics Modal */}
      {analyticsModal && (
        (() => {
          const t = analyticsModal;
          const totalFuelCost = t.fuelLogs?.reduce((sum, f) => sum + Number(f.cost), 0) || 0;
          const totalLiters = t.fuelLogs?.reduce((sum, f) => sum + Number(f.liters), 0) || 0;
          const totalExpenses = t.expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
          const revenue = Number(t.revenue) || 0;
          const distance = Number(t.actualDistance || t.plannedDistance) || 0;
          
          const efficiency = totalLiters > 0 ? (distance / totalLiters).toFixed(2) : 0;
          const totalCost = totalFuelCost + totalExpenses;
          const profit = revenue - totalCost;

          return (
            <Modal isOpen={true} onClose={() => setAnalyticsModal(null)} title={`Analytics - Trip ${t.tripNumber}`}>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-surface-secondary rounded-lg border border-border">
                    <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Fuel Efficiency</p>
                    <p className="text-lg font-bold text-text-primary">{efficiency} <span className="text-sm font-normal text-text-muted">km/L</span></p>
                  </div>
                  <div className="p-3 bg-surface-secondary rounded-lg border border-border">
                    <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Benefit Cost (Profit)</p>
                    <p className={`text-lg font-bold ${profit >= 0 ? 'text-success' : 'text-error'}`}>₹{profit.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="space-y-2 mt-2 border-t border-border pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Revenue</span>
                    <span className="font-semibold text-text-primary">₹{revenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Fuel Cost ({totalLiters} L)</span>
                    <span className="font-semibold text-error">- ₹{totalFuelCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Other Expenses</span>
                    <span className="font-semibold text-error">- ₹{totalExpenses.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-border">
                    <span className="font-semibold text-text-primary">Net Profit</span>
                    <span className={`font-bold ${profit >= 0 ? 'text-success' : 'text-error'}`}>₹{profit.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="flex justify-end pt-2">
                  <button onClick={() => setAnalyticsModal(null)} className="px-4 py-2 bg-surface-secondary border border-border text-text-primary rounded-lg text-sm font-medium hover:bg-border transition-colors">Close</button>
                </div>
              </div>
            </Modal>
          );
        })()
      )}
    </div>
  );
}
