import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Button from '../components/common/Button';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import FormField from '../components/common/FormField';
import InlineMessage from '../components/common/InlineMessage';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SelectInput from '../components/common/SelectInput';
import StatusBadge from '../components/common/StatusBadge';
import SurfaceCard from '../components/common/SurfaceCard';
import TextInput from '../components/common/TextInput';
import { hasPermission } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { createVehicle, getVehicles, retireVehicle, updateVehicle } from '../services/vehicleService';
import { formatOdometer, formatWeightKg } from '../utils/formatters';

const EMPTY_VEHICLE_FORM = {
  registrationNumber: '',
  name: '',
  type: '',
  region: '',
  maximumLoadCapacity: '',
  odometer: '',
  acquisitionCost: '',
  status: 'AVAILABLE'
};

export default function VehiclesPage() {
  const auth = useAuth();
  const { showToast } = useToast();
  const canManageVehicles = hasPermission(auth.user, 'vehicles.manage');
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: '',
    region: ''
  });
  const [state, setState] = useState({
    loading: true,
    error: null,
    vehicles: [],
    filterOptions: {
      types: [],
      regions: []
    }
  });
  const [formState, setFormState] = useState({
    mode: 'create',
    values: EMPTY_VEHICLE_FORM,
    fieldErrors: {},
    formError: '',
    isSubmitting: false,
    editingId: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    vehicle: null,
    isPending: false
  });

  const loadVehicles = useCallback(async (nextFilters = filters) => {
    setState(current => ({
      ...current,
      loading: true,
      error: null
    }));

    try {
      const response = await getVehicles(nextFilters);
      const vehicles = response.data.vehicles || [];
      const types = [...new Set(vehicles.map(vehicle => vehicle.type).filter(Boolean))].sort();
      const regions = [...new Set(vehicles.map(vehicle => vehicle.region).filter(Boolean))].sort();

      setState({
        loading: false,
        error: null,
        vehicles,
        filterOptions: { types, regions }
      });
    } catch (error) {
      setState({
        loading: false,
        error,
        vehicles: [],
        filterOptions: {
          types: [],
          regions: []
        }
      });
    }
  }, [filters]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadVehicles(filters);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [filters, loadVehicles]);

  function updateFilter(field, value) {
    setFilters(current => ({
      ...current,
      [field]: value
    }));
  }

  function applyFilters() {
    loadVehicles(filters);
  }

  function resetFilters() {
    const nextFilters = {
      search: '',
      status: '',
      type: '',
      region: ''
    };
    setFilters(nextFilters);
    loadVehicles(nextFilters);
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

  function startEdit(vehicle) {
    setFormState({
      mode: 'edit',
      editingId: vehicle.id,
      isSubmitting: false,
      formError: '',
      fieldErrors: {},
      values: {
        registrationNumber: vehicle.registrationNumber || '',
        name: vehicle.name || '',
        type: vehicle.type || '',
        region: vehicle.region || '',
        maximumLoadCapacity: String(vehicle.maximumLoadCapacity ?? ''),
        odometer: String(vehicle.odometer ?? ''),
        acquisitionCost: String(vehicle.acquisitionCost ?? ''),
        status: vehicle.status || 'AVAILABLE'
      }
    });
  }

  function resetForm() {
    setFormState({
      mode: 'create',
      editingId: null,
      values: EMPTY_VEHICLE_FORM,
      fieldErrors: {},
      formError: '',
      isSubmitting: false
    });
  }

  function validateForm() {
    const errors = {};
    const { values } = formState;

    if (!values.registrationNumber.trim()) {
      errors.registrationNumber = 'Registration number is required.';
    }

    if (!values.name.trim()) {
      errors.name = 'Vehicle name is required.';
    }

    if (values.maximumLoadCapacity === '' || Number(values.maximumLoadCapacity) <= 0) {
      errors.maximumLoadCapacity = 'Maximum load capacity must be greater than zero.';
    }

    if (values.odometer === '' || Number(values.odometer) < 0) {
      errors.odometer = 'Odometer cannot be negative.';
    }

    if (values.acquisitionCost === '' || Number(values.acquisitionCost) < 0) {
      errors.acquisitionCost = 'Acquisition cost cannot be negative.';
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFormState(current => ({
        ...current,
        fieldErrors: validationErrors
      }));
      return;
    }

    setFormState(current => ({
      ...current,
      isSubmitting: true,
      formError: ''
    }));

    const payload = {
      registrationNumber: formState.values.registrationNumber.trim(),
      name: formState.values.name.trim(),
      type: formState.values.type.trim() || undefined,
      region: formState.values.region.trim() || undefined,
      maximumLoadCapacity: Number(formState.values.maximumLoadCapacity),
      odometer: Number(formState.values.odometer),
      acquisitionCost: Number(formState.values.acquisitionCost),
      status: formState.values.status
    };

    try {
      if (formState.mode === 'edit' && formState.editingId) {
        await updateVehicle(formState.editingId, payload);
        showToast({
          title: 'Vehicle updated',
          message: `${payload.registrationNumber} was updated successfully.`
        });
      } else {
        await createVehicle(payload);
        showToast({
          title: 'Vehicle created',
          message: `${payload.registrationNumber} is now available in the fleet registry.`
        });
      }

      resetForm();
      loadVehicles(filters);
    } catch (error) {
      setFormState(current => ({
        ...current,
        isSubmitting: false,
        fieldErrors: error.fieldErrors || {},
        formError: error.message
      }));
    }
  }

  function requestRetire(vehicle) {
    setConfirmState({
      isOpen: true,
      vehicle,
      isPending: false
    });
  }

  async function confirmRetire() {
    if (!confirmState.vehicle) {
      return;
    }

    setConfirmState(current => ({
      ...current,
      isPending: true
    }));

    try {
      await retireVehicle(confirmState.vehicle.id);
      setConfirmState({
        isOpen: false,
        vehicle: null,
        isPending: false
      });
      showToast({
        title: 'Vehicle retired',
        message: `${confirmState.vehicle.registrationNumber} was retired successfully.`
      });
      loadVehicles(filters);
    } catch (error) {
      setConfirmState(current => ({
        ...current,
        isPending: false
      }));
      showToast({
        title: 'Vehicle retirement failed',
        message: error.message,
        tone: 'error'
      });
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Fleet registry"
        title="Vehicles"
        description="Search the operational fleet, register new vehicles, update key attributes, and retire assets safely."
        actions={(
          <>
            <Button variant="secondary" onClick={resetFilters}>Reset filters</Button>
            <Button onClick={applyFilters}>Apply filters</Button>
          </>
        )}
      />

      <SurfaceCard className="p-5">
        <div className="grid gap-4 md:grid-cols-4">
          <FormField id="vehicle-search" label="Search">
            <TextInput id="vehicle-search" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder="Registration or vehicle name" />
          </FormField>
          <FormField id="vehicle-status" label="Status">
            <SelectInput id="vehicle-status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="ON_TRIP">ON_TRIP</option>
              <option value="IN_SHOP">IN_SHOP</option>
              <option value="RETIRED">RETIRED</option>
            </SelectInput>
          </FormField>
          <FormField id="vehicle-type" label="Type">
            <SelectInput id="vehicle-type" value={filters.type} onChange={(event) => updateFilter('type', event.target.value)}>
              <option value="">All types</option>
              {state.filterOptions.types.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </SelectInput>
          </FormField>
          <FormField id="vehicle-region" label="Region">
            <SelectInput id="vehicle-region" value={filters.region} onChange={(event) => updateFilter('region', event.target.value)}>
              <option value="">All regions</option>
              {state.filterOptions.regions.map((region) => (
                <option key={region} value={region}>{region}</option>
              ))}
            </SelectInput>
          </FormField>
        </div>
      </SurfaceCard>

      {canManageVehicles ? (
        <SurfaceCard className="p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                {formState.mode === 'edit' ? 'Edit vehicle' : 'Register vehicle'}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Vehicle status changes should remain consistent with backend workflow rules.
              </p>
            </div>
            {formState.mode === 'edit' ? (
              <Button variant="secondary" onClick={resetForm}>
                Cancel edit
              </Button>
            ) : null}
          </div>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <FormField id="registrationNumber" label="Registration number" required error={formState.fieldErrors.registrationNumber}>
                <TextInput id="registrationNumber" value={formState.values.registrationNumber} onChange={(event) => updateFormField('registrationNumber', event.target.value)} />
              </FormField>
              <FormField id="name" label="Vehicle name/model" required error={formState.fieldErrors.name}>
                <TextInput id="name" value={formState.values.name} onChange={(event) => updateFormField('name', event.target.value)} />
              </FormField>
              <FormField id="type" label="Type">
                <TextInput id="type" value={formState.values.type} onChange={(event) => updateFormField('type', event.target.value)} />
              </FormField>
              <FormField id="region" label="Region">
                <TextInput id="region" value={formState.values.region} onChange={(event) => updateFormField('region', event.target.value)} />
              </FormField>
              <FormField id="maximumLoadCapacity" label="Maximum load capacity (kg)" required error={formState.fieldErrors.maximumLoadCapacity}>
                <TextInput id="maximumLoadCapacity" type="number" min="0" step="0.01" value={formState.values.maximumLoadCapacity} onChange={(event) => updateFormField('maximumLoadCapacity', event.target.value)} />
              </FormField>
              <FormField id="odometer" label="Odometer (km)" required error={formState.fieldErrors.odometer}>
                <TextInput id="odometer" type="number" min="0" step="0.01" value={formState.values.odometer} onChange={(event) => updateFormField('odometer', event.target.value)} />
              </FormField>
              <FormField id="acquisitionCost" label="Acquisition cost" required error={formState.fieldErrors.acquisitionCost}>
                <TextInput id="acquisitionCost" type="number" min="0" step="0.01" value={formState.values.acquisitionCost} onChange={(event) => updateFormField('acquisitionCost', event.target.value)} />
              </FormField>
              <FormField id="vehicle-status-field" label="Status">
                <SelectInput id="vehicle-status-field" value={formState.values.status} onChange={(event) => updateFormField('status', event.target.value)}>
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="ON_TRIP">ON_TRIP</option>
                  <option value="IN_SHOP">IN_SHOP</option>
                  <option value="RETIRED">RETIRED</option>
                </SelectInput>
              </FormField>
            </div>

            {formState.formError ? (
              <InlineMessage tone="error">{formState.formError}</InlineMessage>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" className="gap-2" disabled={formState.isSubmitting}>
                <Plus className="h-4 w-4" />
                {formState.isSubmitting ? 'Saving...' : formState.mode === 'edit' ? 'Update vehicle' : 'Create vehicle'}
              </Button>
            </div>
          </form>
        </SurfaceCard>
      ) : null}

      {state.loading ? <LoadingState message="Loading vehicles..." /> : null}
      {state.error ? (
        <ErrorState
          title="Vehicle data unavailable"
          message={state.error.message}
          errors={state.error.errors}
          onRetry={() => loadVehicles(filters)}
        />
      ) : null}

      {!state.loading && !state.error ? (
        <SurfaceCard className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Fleet list</h2>
            <p className="mt-1 text-sm text-text-secondary">Live vehicles returned from the protected backend API.</p>
          </div>
          {state.vehicles.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-stone-50">
                  <tr>
                    {['Registration', 'Vehicle', 'Status', 'Capacity', 'Odometer', 'Region', 'Actions'].map((heading) => (
                      <th key={heading} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface">
                  {state.vehicles.map((vehicle) => (
                    <tr key={vehicle.id}>
                      <td className="px-5 py-4 text-sm font-semibold text-text-primary">{vehicle.registrationNumber}</td>
                      <td className="px-5 py-4 text-sm text-text-primary">
                        <div>
                          <p className="font-medium">{vehicle.name}</p>
                          <p className="text-text-secondary">{vehicle.type || 'Unspecified type'}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={vehicle.status} /></td>
                      <td className="px-5 py-4 text-sm text-text-primary">{formatWeightKg(vehicle.maximumLoadCapacity)}</td>
                      <td className="px-5 py-4 text-sm text-text-primary">{formatOdometer(vehicle.odometer)}</td>
                      <td className="px-5 py-4 text-sm text-text-primary">{vehicle.region || 'Unassigned'}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Link to={`/vehicles/${vehicle.id}`} className="inline-flex min-h-[36px] items-center rounded-[10px] border border-border px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-stone-50 focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2">
                            Details
                          </Link>
                          {canManageVehicles ? (
                            <>
                              <Button variant="secondary" className="min-h-[36px] gap-2 px-3 py-2" onClick={() => startEdit(vehicle)}>
                                <Pencil className="h-4 w-4" />
                                Edit
                              </Button>
                              <Button variant="danger" className="min-h-[36px] gap-2 px-3 py-2" onClick={() => requestRetire(vehicle)}>
                                <Trash2 className="h-4 w-4" />
                                Retire
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <EmptyState title="No vehicles found" message="Try adjusting the filters or create a new vehicle to seed the registry." />
            </div>
          )}
        </SurfaceCard>
      ) : null}

      <ConfirmationDialog
        isOpen={confirmState.isOpen}
        title="Retire vehicle"
        description={confirmState.vehicle ? `Retire ${confirmState.vehicle.registrationNumber}? Vehicles with history will be safely marked RETIRED by the backend.` : ''}
        confirmLabel="Retire vehicle"
        isPending={confirmState.isPending}
        onCancel={() => setConfirmState({ isOpen: false, vehicle: null, isPending: false })}
        onConfirm={confirmRetire}
      />
    </div>
  );
}
