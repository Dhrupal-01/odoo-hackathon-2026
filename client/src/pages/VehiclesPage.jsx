import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import FormField, { inputClass, errorInputClass } from '../components/common/FormField';
import { useToast } from '../components/common/Toast';
import { useAuth } from '../hooks/useAuth';
import {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../services/vehicleService';
import {
  Plus, Search, RefreshCw, Pencil, Trash2, Truck, Loader2,
  ChevronLeft, ChevronRight, SlidersHorizontal, X
} from 'lucide-react';

const VEHICLE_STATUSES = ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'];
const VEHICLE_TYPES = ['Truck', 'Van', 'Bus', 'Tanker', 'Pickup', 'Trailer', 'Other'];

const EMPTY_FORM = {
  registrationNumber: '',
  name: '',
  type: '',
  region: '',
  maximumLoadCapacity: '',
  odometer: '',
  acquisitionCost: '',
  status: 'AVAILABLE',
};

function SkeletonRow() {
  return (
    <tr className="border-b border-slate-100">
      {[...Array(7)].map((_, i) => (
        <td key={i} className="px-4 py-4">
          <div className="h-4 bg-slate-100 rounded animate-pulse" style={{ width: `${60 + Math.random() * 30}%` }} />
        </td>
      ))}
    </tr>
  );
}

export default function VehiclesPage() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const canManage = hasRole('FLEET_MANAGER');

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchVehicles = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    const res = await getVehicles({
      search: debouncedSearch || undefined,
      status: statusFilter || undefined,
    });
    if (res.success) {
      setVehicles(res.data);
    } else {
      toast.error(res.message || 'Failed to load vehicles');
    }
    setLoading(false);
    setRefreshing(false);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(vehicles.length / PAGE_SIZE));
  const paginated = vehicles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Form helpers
  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditTarget(v);
    setForm({
      registrationNumber: v.registrationNumber || '',
      name: v.name || '',
      type: v.type || '',
      region: v.region || '',
      maximumLoadCapacity: v.maximumLoadCapacity?.toString() || '',
      odometer: v.odometer?.toString() || '',
      acquisitionCost: v.acquisitionCost?.toString() || '',
      status: v.status || 'AVAILABLE',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!form.registrationNumber.trim()) errors.registrationNumber = 'Registration number is required.';
    if (!form.name.trim()) errors.name = 'Vehicle name is required.';
    if (!form.maximumLoadCapacity || isNaN(Number(form.maximumLoadCapacity))) errors.maximumLoadCapacity = 'Valid capacity is required.';
    if (!form.acquisitionCost || isNaN(Number(form.acquisitionCost))) errors.acquisitionCost = 'Valid acquisition cost is required.';
    if (!form.odometer || isNaN(Number(form.odometer))) errors.odometer = 'Valid odometer reading is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    const payload = {
      registrationNumber: form.registrationNumber.trim(),
      name: form.name.trim(),
      type: form.type || undefined,
      region: form.region || undefined,
      maximumLoadCapacity: Number(form.maximumLoadCapacity),
      odometer: Number(form.odometer),
      acquisitionCost: Number(form.acquisitionCost),
      status: form.status,
    };

    const res = editTarget
      ? await updateVehicle(editTarget.id, payload)
      : await createVehicle(payload);

    if (res.success) {
      toast.success(editTarget ? 'Vehicle updated successfully.' : 'Vehicle added successfully.');
      setModalOpen(false);
      fetchVehicles(true);
    } else {
      toast.error(res.message || 'Failed to save vehicle.');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const res = await deleteVehicle(deleteTarget.id);
    if (res.success) {
      toast.success('Vehicle retired successfully.');
      setDeleteTarget(null);
      fetchVehicles(true);
    } else {
      toast.error(res.message || 'Failed to retire vehicle.');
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
            <div className="h-10 w-10 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-purple-200">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Vehicle Registry</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {loading ? '...' : `${vehicles.length} vehicles total`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchVehicles(true)}
              disabled={refreshing}
              className="p-2.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            {canManage && (
              <button
                onClick={openCreate}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-95 transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                Add Vehicle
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
                placeholder="Search by name or registration..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
              />
            </div>
            <button
              onClick={() => setShowFilters((p) => !p)}
              className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${showFilters ? 'border-purple-300 bg-purple-50 text-purple-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {statusFilter && <span className="h-2 w-2 rounded-full bg-purple-600" />}
            </button>
          </div>

          {showFilters && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
              <span className="text-xs font-semibold text-slate-500 self-center">Status:</span>
              {['', ...VEHICLE_STATUSES].map((s) => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setPage(1); }}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${statusFilter === s ? 'bg-purple-600 text-white border-purple-600' : 'bg-white border-slate-200 text-slate-600 hover:border-purple-300'}`}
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
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vehicle</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Reg. Number</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Region</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Capacity (kg)</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  {canManage && <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(6)].map((_, i) => <SkeletonRow key={i} />)
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={canManage ? 7 : 6} className="text-center py-16 text-slate-400">
                      <Truck className="h-10 w-10 mx-auto mb-3 opacity-30" />
                      <p className="font-medium text-slate-500">No vehicles found</p>
                      <p className="text-xs mt-1">Try adjusting your search or filters</p>
                    </td>
                  </tr>
                ) : (
                  paginated.map((v) => (
                    <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4 font-medium text-slate-900">{v.name}</td>
                      <td className="px-4 py-4 text-slate-600 font-mono text-xs">{v.registrationNumber}</td>
                      <td className="px-4 py-4 text-slate-600">{v.type || '—'}</td>
                      <td className="px-4 py-4 text-slate-600">{v.region || '—'}</td>
                      <td className="px-4 py-4 text-slate-600">{Number(v.maximumLoadCapacity).toLocaleString()}</td>
                      <td className="px-4 py-4"><Badge status={v.status} /></td>
                      {canManage && (
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEdit(v)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                              title="Edit vehicle"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(v)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                              title="Retire vehicle"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && vehicles.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, vehicles.length)} of {vehicles.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-3 py-1 text-xs font-medium text-slate-700">{page} / {totalPages}</span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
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
        title={editTarget ? 'Edit Vehicle' : 'Add New Vehicle'}
        size="md"
        footer={
          <>
            <button
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-lg shadow-sm disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editTarget ? 'Update Vehicle' : 'Add Vehicle'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Registration Number" id="regNum" required error={formErrors.registrationNumber}>
            <input
              id="regNum"
              {...ff('registrationNumber')}
              placeholder="e.g. KA-01-AB-1234"
              className={formErrors.registrationNumber ? errorInputClass : inputClass}
              disabled={!!editTarget}
            />
          </FormField>
          <FormField label="Vehicle Name" id="vname" required error={formErrors.name}>
            <input id="vname" {...ff('name')} placeholder="e.g. Volvo FH16" className={formErrors.name ? errorInputClass : inputClass} />
          </FormField>
          <FormField label="Type" id="vtype">
            <select id="vtype" {...ff('type')} className={inputClass}>
              <option value="">Select type</option>
              {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Region" id="vregion">
            <input id="vregion" {...ff('region')} placeholder="e.g. North Zone" className={inputClass} />
          </FormField>
          <FormField label="Max Load Capacity (kg)" id="vcap" required error={formErrors.maximumLoadCapacity}>
            <input id="vcap" type="number" min="0" {...ff('maximumLoadCapacity')} placeholder="e.g. 10000" className={formErrors.maximumLoadCapacity ? errorInputClass : inputClass} />
          </FormField>
          <FormField label="Odometer (km)" id="vodometer" required error={formErrors.odometer}>
            <input id="vodometer" type="number" min="0" {...ff('odometer')} placeholder="e.g. 45000" className={formErrors.odometer ? errorInputClass : inputClass} />
          </FormField>
          <FormField label="Acquisition Cost (₹)" id="vacost" required error={formErrors.acquisitionCost} className="sm:col-span-2">
            <input id="vacost" type="number" min="0" {...ff('acquisitionCost')} placeholder="e.g. 3500000" className={formErrors.acquisitionCost ? errorInputClass : inputClass} />
          </FormField>
          {editTarget && (
            <FormField label="Status" id="vstatus" className="sm:col-span-2">
              <select id="vstatus" {...ff('status')} className={inputClass}>
                {VEHICLE_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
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
        title="Retire Vehicle"
        message={`Are you sure you want to retire "${deleteTarget?.name}"? Vehicles with history will be marked as RETIRED instead of deleted.`}
        confirmLabel="Retire Vehicle"
      />
    </DashboardLayout>
  );
}
