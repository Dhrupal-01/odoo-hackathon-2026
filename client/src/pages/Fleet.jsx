import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { fetchVehicles, createVehicle, updateVehicle, deleteVehicle } from '../services/vehicleService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const emptyForm = {
  registrationNumber: '', name: '', type: 'Van', region: 'NA',
  maximumLoadCapacity: '', odometer: '0', acquisitionCost: '', status: 'AVAILABLE'
};

export default function Fleet() {
  const { searchValue } = useOutletContext();
  const { hasRole } = useAuth();
  const toast = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadVehicles(); }, [filters]);

  async function loadVehicles() {
    setLoading(true);
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.status) params.status = filters.status;
    if (searchValue) params.search = searchValue;
    const res = await fetchVehicles(params);
    if (res.success) setVehicles(res.data);
    setLoading(false);
  }

  useEffect(() => {
    const timeout = setTimeout(loadVehicles, 300);
    return () => clearTimeout(timeout);
  }, [searchValue]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(vehicle) {
    setEditing(vehicle);
    setForm({
      registrationNumber: vehicle.registrationNumber,
      name: vehicle.name,
      type: vehicle.type || 'Van',
      region: vehicle.region || 'NA',
      maximumLoadCapacity: vehicle.maximumLoadCapacity,
      odometer: vehicle.odometer,
      acquisitionCost: vehicle.acquisitionCost,
      status: vehicle.status
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const res = editing
      ? await updateVehicle(editing.id, form)
      : await createVehicle(form);

    if (res.success) {
      toast.success(editing ? 'Vehicle updated successfully' : 'Vehicle created successfully');
      setModalOpen(false);
      loadVehicles();
    } else {
      toast.error(res.message);
    }
    setSubmitting(false);
  }

  async function handleDelete(id) {
    if (!confirm('Retire this vehicle?')) return;
    const res = await deleteVehicle(id);
    if (res.success) {
      toast.success('Vehicle retired');
      loadVehicles();
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Vehicle Registry</h1>
          <p className="text-sm text-text-secondary mt-0.5">Manage fleet assets and lifecycle</p>
        </div>
        {hasRole('FLEET_MANAGER') && (
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors">
            <Plus className="w-4 h-4" /> Add Vehicle
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={filters.type}
          onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
          className="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none"
        >
          <option value="">Type: All</option>
          <option value="Van">Van</option>
          <option value="Truck">Truck</option>
          <option value="Standard">Standard</option>
        </select>
        <select
          value={filters.status}
          onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          className="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none"
        >
          <option value="">Status: All</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="IN_SHOP">In Shop</option>
          <option value="RETIRED">Retired</option>
        </select>
      </div>

      {/* Business rule */}
      <p className="text-xs text-warning font-medium">
        📋 Rule: Registration No. must be unique · Retired/In Shop vehicles are hidden from Trip Dispatcher
      </p>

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
                  <th>Reg. No. (Unique)</th>
                  <th>Name/Model</th>
                  <th>Type</th>
                  <th>Capacity</th>
                  <th>Odometer</th>
                  <th>Acq. Cost</th>
                  <th>Status</th>
                  {hasRole('FLEET_MANAGER') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {vehicles.map(v => (
                  <tr key={v.id}>
                    <td className="font-mono text-xs font-semibold">{v.registrationNumber}</td>
                    <td className="font-medium">{v.name}</td>
                    <td>{v.type || '—'}</td>
                    <td>{Number(v.maximumLoadCapacity).toLocaleString()} kg</td>
                    <td>{Number(v.odometer).toLocaleString()}</td>
                    <td>₹{Number(v.acquisitionCost).toLocaleString()}</td>
                    <td><StatusBadge status={v.status} /></td>
                    {hasRole('FLEET_MANAGER') && (
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(v)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-info transition-colors">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(v.id)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-error transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {vehicles.length === 0 && (
                  <tr><td colSpan="8" className="text-center text-text-muted py-12">No vehicles found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Vehicle' : 'Add Vehicle'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Registration No.</label>
              <input value={form.registrationNumber} onChange={e => setForm(f => ({ ...f, registrationNumber: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Vehicle Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="Van">Van</option>
                <option value="Truck">Truck</option>
                <option value="Mini">Mini</option>
                <option value="Standard">Standard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Region</label>
              <select value={form.region} onChange={e => setForm(f => ({ ...f, region: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="NA">NA</option>
                <option value="EU">EU</option>
                <option value="APAC">APAC</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Max Load Capacity (kg)</label>
              <input type="number" value={form.maximumLoadCapacity} onChange={e => setForm(f => ({ ...f, maximumLoadCapacity: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Odometer</label>
              <input type="number" value={form.odometer} onChange={e => setForm(f => ({ ...f, odometer: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Acquisition Cost (₹)</label>
              <input type="number" value={form.acquisitionCost} onChange={e => setForm(f => ({ ...f, acquisitionCost: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            {editing && (
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                  className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                  <option value="AVAILABLE">Available</option>
                  <option value="ON_TRIP">On Trip</option>
                  <option value="IN_SHOP">In Shop</option>
                  <option value="RETIRED">Retired</option>
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary border border-border rounded-lg hover:bg-surface-secondary transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-6 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
