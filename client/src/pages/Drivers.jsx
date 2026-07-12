import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { fetchDrivers, createDriver, updateDriver, deleteDriver } from '../services/driverService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const emptyForm = {
  name: '', licenseNumber: '', licenseCategory: 'LMV', licenseExpiryDate: '',
  contactNumber: '', safetyScore: 100, status: 'AVAILABLE', region: 'NA'
};

const statusFilters = ['Available', 'On Trip', 'Off Duty', 'Suspended'];

export default function Drivers() {
  const { searchValue } = useOutletContext();
  const { hasRole } = useAuth();
  const toast = useToast();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadDrivers(); }, [statusFilter]);

  async function loadDrivers() {
    setLoading(true);
    const params = {};
    if (statusFilter) params.status = statusFilter.toUpperCase().replace(/\s+/g, '_');
    if (searchValue) params.search = searchValue;
    const res = await fetchDrivers(params);
    if (res.success) setDrivers(res.data);
    setLoading(false);
  }

  useEffect(() => {
    const timeout = setTimeout(loadDrivers, 300);
    return () => clearTimeout(timeout);
  }, [searchValue]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(driver) {
    setEditing(driver);
    setForm({
      name: driver.name,
      licenseNumber: driver.licenseNumber,
      licenseCategory: driver.licenseCategory || 'LMV',
      licenseExpiryDate: driver.licenseExpiryDate?.slice(0, 10) || '',
      contactNumber: driver.contactNumber || '',
      safetyScore: driver.safetyScore,
      status: driver.status,
      region: driver.region || 'NA'
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    const payload = { ...form, safetyScore: Number(form.safetyScore) };
    const res = editing
      ? await updateDriver(editing.id, payload)
      : await createDriver(payload);
    if (res.success) {
      toast.success(editing ? 'Driver updated' : 'Driver added');
      setModalOpen(false);
      loadDrivers();
    } else {
      toast.error(res.message);
    }
    setSubmitting(false);
  }

  async function handleDelete(id) {
    if (!confirm('Archive this driver?')) return;
    const res = await deleteDriver(id);
    if (res.success) {
      toast.success('Driver archived');
      loadDrivers();
    } else {
      toast.error(res.message);
    }
  }

  function isExpired(dateStr) {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { month: '2-digit', year: 'numeric' });
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Drivers & Safety Profiles</h1>
          <p className="text-sm text-text-secondary mt-0.5">Manage driver profiles, compliance, and safety scores</p>
        </div>
        {hasRole('SAFETY_OFFICER') && (
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors">
            <Plus className="w-4 h-4" /> Add Driver
          </button>
        )}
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
                  <th>Driver</th>
                  <th>License No</th>
                  <th>Category</th>
                  <th>Expiry</th>
                  <th>Contact</th>
                  <th>Safety</th>
                  <th>Status</th>
                  {hasRole('SAFETY_OFFICER') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {drivers.map(d => (
                  <tr key={d.id}>
                    <td className="font-medium">{d.name}</td>
                    <td className="font-mono text-xs">{d.licenseNumber}</td>
                    <td>{d.licenseCategory || '—'}</td>
                    <td>
                      <span className={isExpired(d.licenseExpiryDate) ? 'text-error font-semibold' : ''}>
                        {formatDate(d.licenseExpiryDate)}
                        {isExpired(d.licenseExpiryDate) && ' EXPIRED'}
                      </span>
                    </td>
                    <td className="text-text-secondary">{d.contactNumber || '—'}</td>
                    <td>
                      <span className={`font-semibold ${
                        d.safetyScore >= 80 ? 'text-success' :
                        d.safetyScore >= 50 ? 'text-warning' : 'text-error'
                      }`}>{d.safetyScore}</span>
                    </td>
                    <td><StatusBadge status={d.status} /></td>
                    {hasRole('SAFETY_OFFICER') && (
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(d)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-info transition-colors">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded-md hover:bg-surface-secondary text-text-muted hover:text-error transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {drivers.length === 0 && (
                  <tr><td colSpan="8" className="text-center text-text-muted py-12">No drivers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Toggle Status Filters */}
      <div>
        <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Toggle Status</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setStatusFilter('')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              !statusFilter ? 'bg-primary text-white' : 'bg-surface-secondary text-text-secondary border border-border hover:border-primary/50'
            }`}
          >All</button>
          {statusFilters.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                statusFilter === s ? 'bg-primary text-white' : 'bg-surface-secondary text-text-secondary border border-border hover:border-primary/50'
              }`}
            >{s}</button>
          ))}
        </div>
      </div>

      <p className="text-xs text-warning font-medium">
        📋 Rule: Expired license or Suspended status → blocked from trip assignment
      </p>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Driver' : 'Add Driver'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">License No</label>
              <input value={form.licenseNumber} onChange={e => setForm(f => ({ ...f, licenseNumber: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Category</label>
              <select value={form.licenseCategory} onChange={e => setForm(f => ({ ...f, licenseCategory: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                <option value="LMV">LMV</option>
                <option value="HMV">HMV</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">License Expiry</label>
              <input type="date" value={form.licenseExpiryDate} onChange={e => setForm(f => ({ ...f, licenseExpiryDate: e.target.value }))} required
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Contact</label>
              <input value={form.contactNumber} onChange={e => setForm(f => ({ ...f, contactNumber: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Safety Score</label>
              <input type="number" min="0" max="100" value={form.safetyScore} onChange={e => setForm(f => ({ ...f, safetyScore: e.target.value }))}
                className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none" />
            </div>
            {editing && (
              <div>
                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                  className="w-full px-3 py-2 bg-surface-secondary border border-border rounded-lg text-sm text-text-primary focus:border-primary focus:outline-none">
                  <option value="AVAILABLE">Available</option>
                  <option value="ON_TRIP">On Trip</option>
                  <option value="OFF_DUTY">Off Duty</option>
                  <option value="SUSPENDED">Suspended</option>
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
