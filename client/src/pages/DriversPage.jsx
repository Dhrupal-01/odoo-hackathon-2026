import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import FormField, { inputClass, errorInputClass } from '../components/common/FormField';
import { useToast } from '../components/common/Toast';
import { useAuth } from '../hooks/useAuth';
import {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
} from '../services/driverService';
import {
  Plus, Search, RefreshCw, Pencil, Trash2, Users, Loader2,
  ChevronLeft, ChevronRight, SlidersHorizontal, AlertTriangle
} from 'lucide-react';

const DRIVER_STATUSES = ['AVAILABLE', 'ON_TRIP', 'OFF_DUTY', 'SUSPENDED'];
const LICENSE_CATEGORIES = ['A', 'B', 'C', 'D', 'E', 'HMV', 'LMV'];

const EMPTY_FORM = {
  name: '',
  licenseNumber: '',
  licenseCategory: '',
  licenseExpiryDate: '',
  contactNumber: '',
  region: '',
  status: 'AVAILABLE',
};

function getLicenseBadge(expiryDate) {
  if (!expiryDate) return null;
  const expiry = new Date(expiryDate);
  const now = new Date();
  const diffDays = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: 'EXPIRED', label: 'Expired' };
  if (diffDays <= 30) return { status: 'EXPIRING', label: `Expires in ${diffDays}d` };
  return null;
}

function SkeletonRow() {
  return (
    <tr className="border-b border-slate-100">
      {[...Array(7)].map((_, i) => (
        <td key={i} className="px-4 py-4">
          <div className="h-4 bg-slate-100 rounded animate-pulse" style={{ width: `${50 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

export default function DriversPage() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const canManage = hasRole('SAFETY_OFFICER');

  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchDrivers = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    const res = await getDrivers({
      search: debouncedSearch || undefined,
      status: statusFilter || undefined,
    });
    if (res.success) {
      setDrivers(res.data);
    } else {
      toast.error(res.message || 'Failed to load drivers');
    }
    setLoading(false);
    setRefreshing(false);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => { fetchDrivers(); }, [fetchDrivers]);

  const totalPages = Math.max(1, Math.ceil(drivers.length / PAGE_SIZE));
  const paginated = drivers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditTarget(d);
    const expiry = d.licenseExpiryDate ? new Date(d.licenseExpiryDate).toISOString().split('T')[0] : '';
    setForm({
      name: d.name || '',
      licenseNumber: d.licenseNumber || '',
      licenseCategory: d.licenseCategory || '',
      licenseExpiryDate: expiry,
      contactNumber: d.contactNumber || '',
      region: d.region || '',
      status: d.status || 'AVAILABLE',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Driver name is required.';
    if (!form.licenseNumber.trim()) errors.licenseNumber = 'License number is required.';
    if (!form.licenseExpiryDate) errors.licenseExpiryDate = 'License expiry date is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      licenseNumber: form.licenseNumber.trim(),
      licenseCategory: form.licenseCategory || undefined,
      licenseExpiryDate: new Date(form.licenseExpiryDate).toISOString(),
      contactNumber: form.contactNumber || undefined,
      region: form.region || undefined,
      status: form.status,
    };

    const res = editTarget
      ? await updateDriver(editTarget.id, payload)
      : await createDriver(payload);

    if (res.success) {
      toast.success(editTarget ? 'Driver updated successfully.' : 'Driver added successfully.');
      setModalOpen(false);
      fetchDrivers(true);
    } else {
      toast.error(res.message || 'Failed to save driver.');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const res = await deleteDriver(deleteTarget.id);
    if (res.success) {
      toast.success('Driver archived successfully.');
      setDeleteTarget(null);
      fetchDrivers(true);
    } else {
      toast.error(res.message || 'Failed to archive driver.');
    }
    setDeleting(false);
  };

  const ff = (field) => ({
    value: form[field],
    onChange: (e) => {
      setForm((p) => ({ ...p, [field]: e.target.value }));
      if (formErrors[field]) setFormErrors((p) => ({ ...p, [field]: '' }));
    },
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-200">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Driver Management</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {loading ? '...' : `${drivers.length} drivers registered`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchDrivers(true)}
              disabled={refreshing}
              className="p-2.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            {canManage && (
              <button
                onClick={openCreate}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-95 transition-all"
              >
                <Plus className="h-4 w-4" />
                Add Driver
              </button>
            )}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name or license number..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            <button
              onClick={() => setShowFilters((p) => !p)}
              className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${showFilters ? 'border-blue-300 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {statusFilter && <span className="h-2 w-2 rounded-full bg-blue-600" />}
            </button>
          </div>
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
              <span className="text-xs font-semibold text-slate-500 self-center">Status:</span>
              {['', ...DRIVER_STATUSES].map((s) => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setPage(1); }}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${statusFilter === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}
                >
                  {s || 'All'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Driver</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">License No.</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">License Expiry</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Safety Score</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  {canManage && <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(6)].map((_, i) => <SkeletonRow key={i} />)
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={canManage ? 7 : 6} className="text-center py-16">
                      <Users className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                      <p className="font-medium text-slate-500">No drivers found</p>
                      <p className="text-xs text-slate-400 mt-1">Try adjusting your search or filters</p>
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => {
                    const licenseBadge = getLicenseBadge(d.licenseExpiryDate);
                    const expiryStr = d.licenseExpiryDate
                      ? new Date(d.licenseExpiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                      : '—';
                    return (
                      <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs shrink-0">
                              {d.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{d.name}</p>
                              {d.contactNumber && <p className="text-xs text-slate-500">{d.contactNumber}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-slate-600 font-mono text-xs">{d.licenseNumber}</td>
                        <td className="px-4 py-4 text-slate-600">{d.licenseCategory || '—'}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-600 text-xs">{expiryStr}</span>
                            {licenseBadge && (
                              <Badge status={licenseBadge.status} label={licenseBadge.label} />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 max-w-[80px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${d.safetyScore >= 80 ? 'bg-green-500' : d.safetyScore >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${d.safetyScore}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-700">{d.safetyScore}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4"><Badge status={d.status} /></td>
                        {canManage && (
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEdit(d)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                                title="Edit driver"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(d)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                                title="Archive driver"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && drivers.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, drivers.length)} of {drivers.length}
              </span>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-3 py-1 text-xs font-medium text-slate-700">{page} / {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editTarget ? 'Edit Driver' : 'Register New Driver'}
        size="md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} disabled={saving} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 rounded-lg shadow-sm disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editTarget ? 'Update Driver' : 'Add Driver'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Full Name" id="dname" required error={formErrors.name} className="sm:col-span-2">
            <input id="dname" {...ff('name')} placeholder="e.g. Rajesh Kumar" className={formErrors.name ? errorInputClass : inputClass} />
          </FormField>
          <FormField label="License Number" id="dlicense" required error={formErrors.licenseNumber}>
            <input id="dlicense" {...ff('licenseNumber')} placeholder="e.g. KA0120120001234" className={formErrors.licenseNumber ? errorInputClass : inputClass} disabled={!!editTarget} />
          </FormField>
          <FormField label="License Category" id="dlicCat">
            <select id="dlicCat" {...ff('licenseCategory')} className={inputClass}>
              <option value="">Select category</option>
              {LICENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>
          <FormField label="License Expiry Date" id="dlicExpiry" required error={formErrors.licenseExpiryDate}>
            <input id="dlicExpiry" type="date" {...ff('licenseExpiryDate')} className={formErrors.licenseExpiryDate ? errorInputClass : inputClass} />
          </FormField>
          <FormField label="Contact Number" id="dcontact">
            <input id="dcontact" {...ff('contactNumber')} placeholder="e.g. +91 9876543210" className={inputClass} />
          </FormField>
          <FormField label="Region" id="dregion">
            <input id="dregion" {...ff('region')} placeholder="e.g. South Zone" className={inputClass} />
          </FormField>
          {editTarget && (
            <FormField label="Status" id="dstatus">
              <select id="dstatus" {...ff('status')} className={inputClass}>
                {DRIVER_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </FormField>
          )}
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Archive Driver"
        message={`Are you sure you want to archive "${deleteTarget?.name}"? Drivers with trip history will be set to OFF_DUTY.`}
        confirmLabel="Archive Driver"
      />
    </DashboardLayout>
  );
}
