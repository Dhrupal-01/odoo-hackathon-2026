import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Wrench, XCircle } from 'lucide-react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import FormField from '../components/common/FormField';
import InlineMessage from '../components/common/InlineMessage';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SelectInput from '../components/common/SelectInput';
import StatusBadge from '../components/common/StatusBadge';
import SurfaceCard from '../components/common/SurfaceCard';
import TextArea from '../components/common/TextArea';
import TextInput from '../components/common/TextInput';
import { hasPermission } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  cancelMaintenance,
  completeMaintenance,
  createMaintenance,
  getMaintenanceRecords
} from '../services/maintenanceService';
import { getVehicles } from '../services/vehicleService';
import { formatCurrency, formatDate } from '../utils/formatters';

const INITIAL_FILTERS = {
  status: '',
  vehicleId: '',
  search: ''
};

const EMPTY_FORM = {
  vehicleId: '',
  type: '',
  description: '',
  cost: '',
  startDate: new Date().toISOString().slice(0, 10)
};

export default function MaintenancePage() {
  const auth = useAuth();
  const { showToast } = useToast();
  const canManageMaintenance = hasPermission(auth.user, 'maintenance.manage');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [recordsState, setRecordsState] = useState({
    loading: true,
    error: null,
    records: []
  });
  const [vehiclesState, setVehiclesState] = useState({
    loading: true,
    error: null,
    vehicles: []
  });
  const [formState, setFormState] = useState({
    values: EMPTY_FORM,
    fieldErrors: {},
    formError: '',
    isSubmitting: false
  });
  const [pendingActionId, setPendingActionId] = useState(null);

  const loadVehicles = useCallback(async () => {
    try {
      const response = await getVehicles();
      setVehiclesState({
        loading: false,
        error: null,
        vehicles: response.data.vehicles || []
      });
    } catch (error) {
      setVehiclesState({
        loading: false,
        error,
        vehicles: []
      });
    }
  }, []);

  const loadRecords = useCallback(async (nextFilters = filters) => {
    setRecordsState(current => ({
      ...current,
      loading: true,
      error: null
    }));

    try {
      const response = await getMaintenanceRecords(nextFilters);
      setRecordsState({
        loading: false,
        error: null,
        records: response.data.records || []
      });
    } catch (error) {
      setRecordsState({
        loading: false,
        error,
        records: []
      });
    }
  }, [filters]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadRecords(filters);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [filters, loadRecords]);

  const vehicleOptions = useMemo(() => vehiclesState.vehicles, [vehiclesState.vehicles]);
  const activeRecords = recordsState.records.filter(record => record.status === 'ACTIVE');
  const historicalRecords = recordsState.records.filter(record => record.status !== 'ACTIVE');

  function updateFilter(field, value) {
    setFilters(current => ({
      ...current,
      [field]: value
    }));
  }

  function resetFilters() {
    setFilters(INITIAL_FILTERS);
    loadRecords(INITIAL_FILTERS);
  }

  function updateFormField(field, value) {
    setFormState(current => ({
      ...current,
      values: {
        ...current.values,
        [field]: value
      },
      formError: '',
      fieldErrors: {
        ...current.fieldErrors,
        [field]: undefined
      }
    }));
  }

  function validateForm() {
    const errors = {};

    if (!formState.values.vehicleId) {
      errors.vehicleId = 'Select a vehicle.';
    }

    if (!formState.values.type.trim()) {
      errors.type = 'Maintenance type is required.';
    }

    if (formState.values.cost && Number(formState.values.cost) < 0) {
      errors.cost = 'Cost cannot be negative.';
    }

    if (!formState.values.startDate) {
      errors.startDate = 'Start date is required.';
    }

    return errors;
  }

  async function handleCreate(event) {
    event.preventDefault();

    const fieldErrors = validateForm();
    if (Object.keys(fieldErrors).length > 0) {
      setFormState(current => ({
        ...current,
        fieldErrors
      }));
      return;
    }

    setFormState(current => ({
      ...current,
      isSubmitting: true,
      formError: ''
    }));

    try {
      await createMaintenance({
        vehicleId: Number(formState.values.vehicleId),
        type: formState.values.type.trim(),
        description: formState.values.description.trim() || undefined,
        cost: formState.values.cost === '' ? undefined : Number(formState.values.cost),
        startDate: formState.values.startDate
      });

      showToast({
        title: 'Maintenance created',
        message: 'Vehicle status moved to In Shop and dispatch eligibility will exclude it.'
      });
      setFormState({
        values: EMPTY_FORM,
        fieldErrors: {},
        formError: '',
        isSubmitting: false
      });
      await Promise.all([loadRecords(filters), loadVehicles()]);
    } catch (error) {
      setFormState(current => ({
        ...current,
        isSubmitting: false,
        fieldErrors: error.fieldErrors || {},
        formError: error.message
      }));
    }
  }

  async function handleLifecycleAction(action, recordId) {
    setPendingActionId(recordId);

    try {
      if (action === 'complete') {
        await completeMaintenance(recordId);
      } else {
        await cancelMaintenance(recordId);
      }

      showToast({
        title: action === 'complete' ? 'Maintenance completed' : 'Maintenance cancelled',
        message: 'The maintenance record and linked vehicle status were refreshed.'
      });
      await Promise.all([loadRecords(filters), loadVehicles()]);
    } catch (error) {
      showToast({
        title: 'Maintenance update failed',
        message: error.message,
        tone: 'error'
      });
    } finally {
      setPendingActionId(null);
    }
  }

  if (recordsState.loading && !recordsState.records.length && vehiclesState.loading) {
    return <LoadingState message="Loading maintenance records..." />;
  }

  const pageError = recordsState.error || vehiclesState.error;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Service operations"
        title="Maintenance"
        description="Track active maintenance, close work orders, and keep dispatch eligibility aligned with real vehicle status."
        actions={(
          <>
            <Button variant="secondary" onClick={resetFilters}>Reset filters</Button>
            <Button onClick={() => loadRecords(filters)}>Refresh maintenance</Button>
          </>
        )}
      />

      <InlineMessage tone="info">
        In Shop vehicles are excluded from dispatch eligibility.
      </InlineMessage>

      <SurfaceCard className="p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <FormField id="maintenance-status" label="Status">
            <SelectInput id="maintenance-status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </SelectInput>
          </FormField>
          <FormField id="maintenance-vehicle" label="Vehicle">
            <SelectInput id="maintenance-vehicle" value={filters.vehicleId} onChange={(event) => updateFilter('vehicleId', event.target.value)}>
              <option value="">All vehicles</option>
              {vehicleOptions.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.registrationNumber} - {vehicle.name}
                </option>
              ))}
            </SelectInput>
          </FormField>
          <FormField id="maintenance-search" label="Search">
            <TextInput id="maintenance-search" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder="Type, description, or registration" />
          </FormField>
        </div>
      </SurfaceCard>

      {canManageMaintenance ? (
        <SurfaceCard className="p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-text-primary">Create maintenance</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Vehicles already on a trip, retired, or already in active maintenance will be rejected by the backend.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleCreate}>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <FormField id="create-maintenance-vehicle" label="Vehicle" required error={formState.fieldErrors.vehicleId}>
                <SelectInput id="create-maintenance-vehicle" value={formState.values.vehicleId} onChange={(event) => updateFormField('vehicleId', event.target.value)}>
                  <option value="">Select a vehicle</option>
                  {vehicleOptions.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.registrationNumber} - {vehicle.name} ({vehicle.status})
                    </option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField id="create-maintenance-type" label="Maintenance type" required error={formState.fieldErrors.type}>
                <TextInput id="create-maintenance-type" value={formState.values.type} onChange={(event) => updateFormField('type', event.target.value)} placeholder="Brake inspection" />
              </FormField>
              <FormField id="create-maintenance-cost" label="Cost" error={formState.fieldErrors.cost}>
                <TextInput id="create-maintenance-cost" type="number" min="0" step="0.01" value={formState.values.cost} onChange={(event) => updateFormField('cost', event.target.value)} />
              </FormField>
              <FormField id="create-maintenance-startDate" label="Start date" required error={formState.fieldErrors.startDate}>
                <TextInput id="create-maintenance-startDate" type="date" value={formState.values.startDate} onChange={(event) => updateFormField('startDate', event.target.value)} />
              </FormField>
            </div>
            <FormField id="create-maintenance-description" label="Description">
              <TextArea id="create-maintenance-description" rows={3} value={formState.values.description} onChange={(event) => updateFormField('description', event.target.value)} placeholder="Routine service details or blocking issue" />
            </FormField>

            {formState.formError ? <InlineMessage tone="error">{formState.formError}</InlineMessage> : null}

            <Button type="submit" className="gap-2" disabled={formState.isSubmitting}>
              <Wrench className="h-4 w-4" />
              {formState.isSubmitting ? 'Creating...' : 'Create maintenance'}
            </Button>
          </form>
        </SurfaceCard>
      ) : null}

      {pageError ? (
        <ErrorState
          title="Maintenance unavailable"
          message={pageError.message}
          errors={pageError.errors}
          onRetry={() => {
            loadRecords(filters);
            loadVehicles();
          }}
        />
      ) : null}

      {!pageError ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <SurfaceCard className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-lg font-semibold text-text-primary">Active maintenance</h2>
              <p className="mt-1 text-sm text-text-secondary">Current in-shop vehicles and open maintenance work.</p>
            </div>
            <div className="divide-y divide-border">
              {activeRecords.length ? activeRecords.map((record) => (
                <div key={record.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-text-primary">{record.vehicle?.registrationNumber}</p>
                        <StatusBadge status={record.status} />
                      </div>
                      <p className="mt-2 text-sm text-text-primary">{record.type}</p>
                      <p className="mt-1 text-sm text-text-secondary">{record.description || 'No description provided.'}</p>
                      <p className="mt-2 text-xs text-text-secondary">
                        Started {formatDate(record.startDate)} · Cost {formatCurrency(record.cost)}
                      </p>
                    </div>
                    {canManageMaintenance ? (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          className="min-h-[36px] gap-2 px-3 py-2"
                          disabled={pendingActionId === record.id}
                          onClick={() => handleLifecycleAction('complete', record.id)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Complete
                        </Button>
                        <Button
                          variant="danger"
                          className="min-h-[36px] gap-2 px-3 py-2"
                          disabled={pendingActionId === record.id}
                          onClick={() => handleLifecycleAction('cancel', record.id)}
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </div>
              )) : (
                <div className="p-5">
                  <EmptyState title="No active maintenance" message="No active maintenance records match the current filters." />
                </div>
              )}
            </div>
          </SurfaceCard>

          <SurfaceCard className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-lg font-semibold text-text-primary">Maintenance history</h2>
              <p className="mt-1 text-sm text-text-secondary">Completed and cancelled records retained for audit and reporting.</p>
            </div>
            <div className="divide-y divide-border">
              {historicalRecords.length ? historicalRecords.map((record) => (
                <div key={record.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-text-primary">{record.vehicle?.registrationNumber}</p>
                        <StatusBadge status={record.status} />
                      </div>
                      <p className="mt-2 text-sm text-text-primary">{record.type}</p>
                      <p className="mt-1 text-sm text-text-secondary">{record.description || 'No description provided.'}</p>
                    </div>
                    <div className="text-right text-xs text-text-secondary">
                      <p>Started {formatDate(record.startDate)}</p>
                      <p className="mt-1">Closed {formatDate(record.completionDate)}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="p-5">
                  <EmptyState title="No maintenance history" message="Completed and cancelled records will appear here." />
                </div>
              )}
            </div>
          </SurfaceCard>
        </div>
      ) : null}
    </div>
  );
}
