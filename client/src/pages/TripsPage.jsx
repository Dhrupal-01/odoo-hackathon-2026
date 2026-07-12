import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import FormField, { inputClass, errorInputClass } from '../components/common/FormField';
import { useToast } from '../components/common/Toast';
import { useAuth } from '../hooks/useAuth';
import {
  getTrips, createTrip, dispatchTrip, completeTrip, cancelTrip, checkTripReadiness
} from '../services/tripService';
import { getDispatchEligibleVehicles } from '../services/vehicleService';
import { getDispatchEligibleDrivers } from '../services/driverService';
import {
  Plus, Search, RefreshCw, Route, Loader2, ChevronLeft, ChevronRight,
  CheckCircle2, XCircle, Zap, Flag, SlidersHorizontal, AlertTriangle, CheckCheck
} from 'lucide-react';

const TRIP_STATUSES = ['DRAFT', 'DISPATCHED', 'COMPLETED', 'CANCELLED'];

const EMPTY_FORM = {
  source: '',
  destination: '',
  cargoWeight: '',
  plannedDistance: '',
  vehicleId: '',
  driverId: '',
};

function SkeletonRow() {
  return (
    <tr className="border-b border-slate-100">
      {[...Array(8)].map((_, i) => (
        <td key={i} className="px-4 py-4">
          <div className="h-4 bg-slate-100 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

function ReadinessPanel({ readiness }) {
  if (!readiness) return null;
  return (
    <div className={`rounded-xl border p-4 ${readiness.ready ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
      <div className="flex items-center gap-2 mb-3">
        {readiness.ready ? (
          <CheckCircle2 className="h-5 w-5 text-green-600" />
        ) : (
          <AlertTriangle className="h-5 w-5 text-red-600" />
        )}
        <span className={`font-semibold text-sm ${readiness.ready ? 'text-green-700' : 'text-red-700'}`}>
          {readiness.ready ? 'Ready to Dispatch' : 'Not Ready – Issues Found'}
        </span>
      </div>
      <div className="space-y-1.5">
        {readiness.checks?.map((check, i) => (
          <div key={i} className="flex items-start gap-2 text-xs">
            {check.passed ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />
            ) : (
              <XCircle className="h-3.5 w-3.5 text-red-500 mt-0.5 shrink-0" />
            )}
            <span className={check.passed ? 'text-slate-600' : 'text-red-700 font-medium'}>{check.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TripsPage() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const canDispatch = hasRole('DISPATCHER');
  const canView = hasRole('FLEET_MANAGER', 'DISPATCHER');

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // Create trip modal
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [eligibleVehicles, setEligibleVehicles] = useState([]);
  const [eligibleDrivers, setEligibleDrivers] = useState([]);
  const [loadingEligible, setLoadingEligible] = useState(false);

  // Readiness modal
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [readinessTrip, setReadinessTrip] = useState(null);
  const [readinessData, setReadinessData] = useState(null);
  const [checkingReadiness, setCheckingReadiness] = useState(false);
  const [dispatching, setDispatching] = useState(false);

  // Complete modal
  const [completeOpen, setCompleteOpen] = useState(false);
  const [completeTrip_, setCompleteTrip] = useState(null);
  const [completeForm, setCompleteForm] = useState({ actualDistance: '', finalOdometer: '', revenue: '' });
  const [completing, setCompleting] = useState(false);

  // Cancel confirm
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchTrips = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    const res = await getTrips({
      search: debouncedSearch || undefined,
      status: statusFilter || undefined,
    });
    if (res.success) setTrips(res.data);
    else toast.error(res.message || 'Failed to load trips');
    setLoading(false);
    setRefreshing(false);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => { fetchTrips(); }, [fetchTrips]);

  const totalPages = Math.max(1, Math.ceil(trips.length / PAGE_SIZE));
  const paginated = trips.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = async () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setCreateOpen(true);
    setLoadingEligible(true);
    const [vRes, dRes] = await Promise.all([getDispatchEligibleVehicles(), getDispatchEligibleDrivers()]);
    setEligibleVehicles(vRes.success ? vRes.data : []);
    setEligibleDrivers(dRes.success ? dRes.data : []);
    setLoadingEligible(false);
  };

  const validate = () => {
    const errors = {};
    if (!form.source.trim()) errors.source = 'Source is required.';
    if (!form.destination.trim()) errors.destination = 'Destination is required.';
    if (!form.cargoWeight || isNaN(Number(form.cargoWeight))) errors.cargoWeight = 'Valid cargo weight is required.';
    if (!form.plannedDistance || isNaN(Number(form.plannedDistance))) errors.plannedDistance = 'Valid planned distance is required.';
    if (!form.vehicleId) errors.vehicleId = 'Please select a vehicle.';
    if (!form.driverId) errors.driverId = 'Please select a driver.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setSaving(true);
    const res = await createTrip({
      source: form.source.trim(),
      destination: form.destination.trim(),
      cargoWeight: Number(form.cargoWeight),
      plannedDistance: Number(form.plannedDistance),
      vehicleId: Number(form.vehicleId),
      driverId: Number(form.driverId),
    });
    if (res.success) {
      toast.success('Trip created in draft state.');
      setCreateOpen(false);
      fetchTrips(true);
    } else {
      toast.error(res.message || 'Failed to create trip.');
    }
    setSaving(false);
  };

  const openReadiness = async (trip) => {
    setReadinessTrip(trip);
    setReadinessData(null);
    setReadinessOpen(true);
    setCheckingReadiness(true);
    const res = await checkTripReadiness(trip.id);
    if (res.success) setReadinessData(res.data);
    else toast.error(res.message || 'Failed to check readiness.');
    setCheckingReadiness(false);
  };

  const handleDispatch = async () => {
    if (!readinessTrip) return;
    setDispatching(true);
    const res = await dispatchTrip(readinessTrip.id);
    if (res.success) {
      toast.success(`Trip ${readinessTrip.tripNumber} dispatched!`);
      setReadinessOpen(false);
      fetchTrips(true);
    } else {
      toast.error(res.message || 'Dispatch failed.');
    }
    setDispatching(false);
  };

  const openComplete = (trip) => {
    setCompleteTrip(trip);
    setCompleteForm({ actualDistance: '', finalOdometer: '', revenue: '' });
    setCompleteOpen(true);
  };

  const handleComplete = async () => {
    setCompleting(true);
    const payload = {
      actualDistance: Number(completeForm.actualDistance) || undefined,
      finalOdometer: Number(completeForm.finalOdometer) || undefined,
      revenue: Number(completeForm.revenue) || 0,
    };
    const res = await completeTrip(completeTrip_.id, payload);
    if (res.success) {
      toast.success(`Trip ${completeTrip_.tripNumber} completed!`);
      setCompleteOpen(false);
      fetchTrips(true);
    } else {
      toast.error(res.message || 'Failed to complete trip.');
    }
    setCompleting(false);
  };

  const handleCancel = async () => {
    setCancelling(true);
    const res = await cancelTrip(cancelTarget.id);
    if (res.success) {
      toast.success(`Trip ${cancelTarget.tripNumber} cancelled.`);
      setCancelTarget(null);
      fetchTrips(true);
    } else {
      toast.error(res.message || 'Failed to cancel trip.');
    }
    setCancelling(false);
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Route className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Trip Dispatcher</h1>
              <p className="text-sm text-slate-500 mt-0.5">{loading ? '...' : `${trips.length} trips total`}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => fetchTrips(true)} disabled={refreshing} className="p-2.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            {canDispatch && (
              <button
                onClick={openCreate}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-95 transition-all"
              >
                <Plus className="h-4 w-4" />
                New Trip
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
                placeholder="Search by trip number, source, or destination..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
            <button
              onClick={() => setShowFilters((p) => !p)}
              className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${showFilters ? 'border-indigo-300 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
          </div>
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
              <span className="text-xs font-semibold text-slate-500 self-center">Status:</span>
              {['', ...TRIP_STATUSES].map((s) => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setPage(1); }}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${statusFilter === s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'}`}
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
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trip #</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Route</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vehicle</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Driver</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cargo (kg)</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  {canDispatch && <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(6)].map((_, i) => <SkeletonRow key={i} />)
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={canDispatch ? 7 : 6} className="text-center py-16">
                      <Route className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                      <p className="font-medium text-slate-500">No trips found</p>
                      <p className="text-xs text-slate-400 mt-1">Create a new trip to get started</p>
                    </td>
                  </tr>
                ) : (
                  paginated.map((trip) => (
                    <tr key={trip.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4 font-mono text-xs font-semibold text-indigo-700">{trip.tripNumber}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <span className="truncate max-w-[80px]">{trip.source}</span>
                          <span className="text-slate-400">→</span>
                          <span className="truncate max-w-[80px]">{trip.destination}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600 text-xs">{trip.vehicle?.name || '—'}</td>
                      <td className="px-4 py-4 text-slate-600 text-xs">{trip.driver?.name || '—'}</td>
                      <td className="px-4 py-4 text-slate-600">{Number(trip.cargoWeight).toLocaleString()}</td>
                      <td className="px-4 py-4"><Badge status={trip.status} /></td>
                      {canDispatch && (
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-1">
                            {trip.status === 'DRAFT' && (
                              <>
                                <button
                                  onClick={() => openReadiness(trip)}
                                  title="Check Readiness & Dispatch"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                                >
                                  <Zap className="h-3.5 w-3.5" />
                                  Dispatch
                                </button>
                                <button
                                  onClick={() => setCancelTarget(trip)}
                                  title="Cancel trip"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                                >
                                  <XCircle className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            {trip.status === 'DISPATCHED' && (
                              <>
                                <button
                                  onClick={() => openComplete(trip)}
                                  title="Mark as Completed"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 transition-colors"
                                >
                                  <CheckCheck className="h-3.5 w-3.5" />
                                  Complete
                                </button>
                                <button
                                  onClick={() => setCancelTarget(trip)}
                                  title="Cancel trip"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                                >
                                  <XCircle className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && trips.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, trips.length)} of {trips.length}
              </span>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-3 py-1 text-xs font-medium">{page}/{totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Trip Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => !saving && setCreateOpen(false)}
        title="Create New Trip"
        size="md"
        footer={
          <>
            <button onClick={() => setCreateOpen(false)} disabled={saving} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50">
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={saving || loadingEligible}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-lg shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Trip
            </button>
          </>
        }
      >
        {loadingEligible ? (
          <div className="flex items-center justify-center py-10 gap-3 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm">Loading available vehicles and drivers...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Source" id="tsource" required error={formErrors.source}>
              <input id="tsource" {...ff('source')} placeholder="e.g. Mumbai Depot" className={formErrors.source ? errorInputClass : inputClass} />
            </FormField>
            <FormField label="Destination" id="tdest" required error={formErrors.destination}>
              <input id="tdest" {...ff('destination')} placeholder="e.g. Pune Warehouse" className={formErrors.destination ? errorInputClass : inputClass} />
            </FormField>
            <FormField label="Cargo Weight (kg)" id="tcargo" required error={formErrors.cargoWeight}>
              <input id="tcargo" type="number" min="0" {...ff('cargoWeight')} placeholder="e.g. 5000" className={formErrors.cargoWeight ? errorInputClass : inputClass} />
            </FormField>
            <FormField label="Planned Distance (km)" id="tdist" required error={formErrors.plannedDistance}>
              <input id="tdist" type="number" min="0" {...ff('plannedDistance')} placeholder="e.g. 200" className={formErrors.plannedDistance ? errorInputClass : inputClass} />
            </FormField>
            <FormField label="Assign Vehicle" id="tvehicle" required error={formErrors.vehicleId} className="sm:col-span-2">
              <select id="tvehicle" {...ff('vehicleId')} className={formErrors.vehicleId ? errorInputClass : inputClass}>
                <option value="">Select an available vehicle</option>
                {eligibleVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.registrationNumber}) — Cap: {Number(v.maximumLoadCapacity).toLocaleString()} kg
                  </option>
                ))}
              </select>
              {eligibleVehicles.length === 0 && <p className="text-xs text-amber-600 mt-1">No available vehicles at the moment.</p>}
            </FormField>
            <FormField label="Assign Driver" id="tdriver" required error={formErrors.driverId} className="sm:col-span-2">
              <select id="tdriver" {...ff('driverId')} className={formErrors.driverId ? errorInputClass : inputClass}>
                <option value="">Select an available driver</option>
                {eligibleDrivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — Lic: {d.licenseNumber}
                  </option>
                ))}
              </select>
              {eligibleDrivers.length === 0 && <p className="text-xs text-amber-600 mt-1">No eligible drivers at the moment.</p>}
            </FormField>
          </div>
        )}
      </Modal>

      {/* Readiness Check & Dispatch Modal */}
      <Modal
        isOpen={readinessOpen}
        onClose={() => !dispatching && setReadinessOpen(false)}
        title={`Dispatch: ${readinessTrip?.tripNumber}`}
        size="md"
        footer={
          <>
            <button onClick={() => setReadinessOpen(false)} disabled={dispatching} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50">
              Close
            </button>
            <button
              onClick={handleDispatch}
              disabled={dispatching || !readinessData?.ready}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-lg shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {dispatching && <Loader2 className="h-4 w-4 animate-spin" />}
              <Zap className="h-4 w-4" />
              Dispatch Trip
            </button>
          </>
        }
      >
        {checkingReadiness ? (
          <div className="flex items-center justify-center py-10 gap-3 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm">Evaluating dispatch readiness...</span>
          </div>
        ) : (
          <ReadinessPanel readiness={readinessData} />
        )}
      </Modal>

      {/* Complete Trip Modal */}
      <Modal
        isOpen={completeOpen}
        onClose={() => !completing && setCompleteOpen(false)}
        title={`Complete: ${completeTrip_?.tripNumber}`}
        size="sm"
        footer={
          <>
            <button onClick={() => setCompleteOpen(false)} disabled={completing} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50">
              Cancel
            </button>
            <button
              onClick={handleComplete}
              disabled={completing}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-lg shadow-sm disabled:opacity-60"
            >
              {completing && <Loader2 className="h-4 w-4 animate-spin" />}
              <Flag className="h-4 w-4" />
              Mark Completed
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Actual Distance (km)" id="cactdist">
            <input
              id="cactdist"
              type="number"
              min="0"
              value={completeForm.actualDistance}
              onChange={(e) => setCompleteForm((p) => ({ ...p, actualDistance: e.target.value }))}
              placeholder="e.g. 195"
              className={inputClass}
            />
          </FormField>
          <FormField label="Final Odometer (km)" id="codo">
            <input
              id="codo"
              type="number"
              min="0"
              value={completeForm.finalOdometer}
              onChange={(e) => setCompleteForm((p) => ({ ...p, finalOdometer: e.target.value }))}
              placeholder="e.g. 47500"
              className={inputClass}
            />
          </FormField>
          <FormField label="Revenue (₹)" id="crev">
            <input
              id="crev"
              type="number"
              min="0"
              value={completeForm.revenue}
              onChange={(e) => setCompleteForm((p) => ({ ...p, revenue: e.target.value }))}
              placeholder="e.g. 25000"
              className={inputClass}
            />
          </FormField>
        </div>
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmDialog
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Trip"
        message={`Are you sure you want to cancel trip "${cancelTarget?.tripNumber}"? This action will free the assigned vehicle and driver.`}
        confirmLabel="Cancel Trip"
      />
    </DashboardLayout>
  );
}
