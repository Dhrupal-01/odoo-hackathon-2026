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
import { archiveDriver, createDriver, getDrivers, updateDriver } from '../services/driverService';
import { formatDate } from '../utils/formatters';
import { getLicenceStatus } from '../utils/driverStatus';

const EMPTY_DRIVER_FORM = {
  name: '',
  licenseNumber: '',
  licenseCategory: '',
  licenseExpiryDate: '',
  contactNumber: '',
  safetyScore: '',
  status: 'AVAILABLE',
  region: ''
};

export default function DriversPage() {
  const auth = useAuth();
  const { showToast } = useToast();
  const canManageDrivers = hasPermission(auth.user, 'drivers.manage');
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    region: '',
    licenseCategory: ''
  });
  const [state, setState] = useState({
    loading: true,
    error: null,
    drivers: []
  });
  const [formState, setFormState] = useState({
    mode: 'create',
    values: EMPTY_DRIVER_FORM,
    fieldErrors: {},
    formError: '',
    isSubmitting: false,
    editingId: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    driver: null,
    isPending: false
  });

  const loadDrivers = useCallback(async (nextFilters = filters) => {
    setState(current => ({
      ...current,
      loading: true,
      error: null
    }));

    try {
      const response = await getDrivers(nextFilters);
      setState({
        loading: false,
        error: null,
        drivers: response.data.drivers || []
      });
    } catch (error) {
      setState({
        loading: false,
        error,
        drivers: []
      });
    }
  }, [filters]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadDrivers(filters);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [filters, loadDrivers]);

  function updateFilter(field, value) {
    setFilters(current => ({
      ...current,
      [field]: value
    }));
  }

  function applyFilters() {
    loadDrivers(filters);
  }

  function resetFilters() {
    const nextFilters = {
      search: '',
      status: '',
      region: '',
      licenseCategory: ''
    };
    setFilters(nextFilters);
    loadDrivers(nextFilters);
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

  function startEdit(driver) {
    setFormState({
      mode: 'edit',
      editingId: driver.id,
      isSubmitting: false,
      formError: '',
      fieldErrors: {},
      values: {
        name: driver.name || '',
        licenseNumber: driver.licenseNumber || '',
        licenseCategory: driver.licenseCategory || '',
        licenseExpiryDate: driver.licenseExpiryDate ? String(driver.licenseExpiryDate).slice(0, 10) : '',
        contactNumber: driver.contactNumber || '',
        safetyScore: String(driver.safetyScore ?? ''),
        status: driver.status || 'AVAILABLE',
        region: driver.region || ''
      }
    });
  }

  function resetForm() {
    setFormState({
      mode: 'create',
      editingId: null,
      values: EMPTY_DRIVER_FORM,
      fieldErrors: {},
      formError: '',
      isSubmitting: false
    });
  }

  function validateForm() {
    const errors = {};
    const { values } = formState;

    if (!values.name.trim()) {
      errors.name = 'Driver name is required.';
    }

    if (!values.licenseNumber.trim()) {
      errors.licenseNumber = 'Licence number is required.';
    }

    if (!values.licenseExpiryDate) {
      errors.licenseExpiryDate = 'Licence expiry date is required.';
    }

    if (values.safetyScore !== '' && (Number(values.safetyScore) < 0 || Number(values.safetyScore) > 100)) {
      errors.safetyScore = 'Safety score must be between 0 and 100.';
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
      name: formState.values.name.trim(),
      licenseNumber: formState.values.licenseNumber.trim(),
      licenseCategory: formState.values.licenseCategory.trim() || undefined,
      licenseExpiryDate: formState.values.licenseExpiryDate,
      contactNumber: formState.values.contactNumber.trim() || undefined,
      safetyScore: formState.values.safetyScore === '' ? undefined : Number(formState.values.safetyScore),
      status: formState.values.status,
      region: formState.values.region.trim() || undefined
    };

    try {
      if (formState.mode === 'edit' && formState.editingId) {
        await updateDriver(formState.editingId, payload);
        showToast({
          title: 'Driver updated',
          message: `${payload.name} was updated successfully.`
        });
      } else {
        await createDriver(payload);
        showToast({
          title: 'Driver created',
          message: `${payload.name} is now available in the driver registry.`
        });
      }

      resetForm();
      loadDrivers(filters);
    } catch (error) {
      setFormState(current => ({
        ...current,
        isSubmitting: false,
        fieldErrors: error.fieldErrors || {},
        formError: error.message
      }));
    }
  }

  async function confirmArchive() {
    if (!confirmState.driver) {
      return;
    }

    setConfirmState(current => ({
      ...current,
      isPending: true
    }));

    try {
      await archiveDriver(confirmState.driver.id);
      setConfirmState({
        isOpen: false,
        driver: null,
        isPending: false
      });
      showToast({
        title: 'Driver archived',
        message: `${confirmState.driver.name} was updated successfully.`
      });
      loadDrivers(filters);
    } catch (error) {
      setConfirmState(current => ({
        ...current,
        isPending: false
      }));
      showToast({
        title: 'Driver archive failed',
        message: error.message,
        tone: 'error'
      });
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Driver registry"
        title="Drivers"
        description="Monitor licence validity, driver status, and safety readiness directly from the backend."
        actions={(
          <>
            <Button variant="secondary" onClick={resetFilters}>Reset filters</Button>
            <Button onClick={applyFilters}>Apply filters</Button>
          </>
        )}
      />

      <SurfaceCard className="p-5">
        <div className="grid gap-4 md:grid-cols-4">
          <FormField id="driver-search" label="Search">
            <TextInput id="driver-search" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder="Driver name or licence number" />
          </FormField>
          <FormField id="driver-status" label="Status">
            <SelectInput id="driver-status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="ON_TRIP">ON_TRIP</option>
              <option value="OFF_DUTY">OFF_DUTY</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </SelectInput>
          </FormField>
          <FormField id="driver-region" label="Region">
            <TextInput id="driver-region" value={filters.region} onChange={(event) => updateFilter('region', event.target.value)} placeholder="NA" />
          </FormField>
          <FormField id="license-category-filter" label="Licence category">
            <TextInput id="license-category-filter" value={filters.licenseCategory} onChange={(event) => updateFilter('licenseCategory', event.target.value)} placeholder="B, C, LMV..." />
          </FormField>
        </div>
      </SurfaceCard>

      {canManageDrivers ? (
        <SurfaceCard className="p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                {formState.mode === 'edit' ? 'Edit driver' : 'Register driver'}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Keep licence validity and safety score aligned with the protected backend record.
              </p>
            </div>
            {formState.mode === 'edit' ? (
              <Button variant="secondary" onClick={resetForm}>Cancel edit</Button>
            ) : null}
          </div>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <FormField id="driver-name" label="Driver name" required error={formState.fieldErrors.name}>
                <TextInput id="driver-name" value={formState.values.name} onChange={(event) => updateFormField('name', event.target.value)} />
              </FormField>
              <FormField id="licenseNumber" label="Licence number" required error={formState.fieldErrors.licenseNumber}>
                <TextInput id="licenseNumber" value={formState.values.licenseNumber} onChange={(event) => updateFormField('licenseNumber', event.target.value)} />
              </FormField>
              <FormField id="licenseCategory" label="Licence category">
                <TextInput id="licenseCategory" value={formState.values.licenseCategory} onChange={(event) => updateFormField('licenseCategory', event.target.value)} />
              </FormField>
              <FormField id="licenseExpiryDate" label="Licence expiry date" required error={formState.fieldErrors.licenseExpiryDate}>
                <TextInput id="licenseExpiryDate" type="date" value={formState.values.licenseExpiryDate} onChange={(event) => updateFormField('licenseExpiryDate', event.target.value)} />
              </FormField>
              <FormField id="contactNumber" label="Contact number">
                <TextInput id="contactNumber" value={formState.values.contactNumber} onChange={(event) => updateFormField('contactNumber', event.target.value)} />
              </FormField>
              <FormField id="safetyScore" label="Safety score" error={formState.fieldErrors.safetyScore}>
                <TextInput id="safetyScore" type="number" min="0" max="100" step="1" value={formState.values.safetyScore} onChange={(event) => updateFormField('safetyScore', event.target.value)} />
              </FormField>
              <FormField id="driver-status-field" label="Status">
                <SelectInput id="driver-status-field" value={formState.values.status} onChange={(event) => updateFormField('status', event.target.value)}>
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="ON_TRIP">ON_TRIP</option>
                  <option value="OFF_DUTY">OFF_DUTY</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </SelectInput>
              </FormField>
              <FormField id="driver-region-field" label="Region">
                <TextInput id="driver-region-field" value={formState.values.region} onChange={(event) => updateFormField('region', event.target.value)} />
              </FormField>
            </div>

            {formState.formError ? (
              <InlineMessage tone="error">{formState.formError}</InlineMessage>
            ) : null}

            <Button type="submit" className="gap-2" disabled={formState.isSubmitting}>
              <Plus className="h-4 w-4" />
              {formState.isSubmitting ? 'Saving...' : formState.mode === 'edit' ? 'Update driver' : 'Create driver'}
            </Button>
          </form>
        </SurfaceCard>
      ) : null}

      {state.loading ? <LoadingState message="Loading drivers..." /> : null}
      {state.error ? (
        <ErrorState
          title="Driver data unavailable"
          message={state.error.message}
          onRetry={() => loadDrivers(filters)}
        />
      ) : null}

      {!state.loading && !state.error ? (
        <SurfaceCard className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Driver list</h2>
          </div>
          {state.drivers.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-stone-50">
                  <tr>
                    {['Driver', 'Licence', 'Status', 'Expiry', 'Safety', 'Region', 'Actions'].map((heading) => (
                      <th key={heading} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface">
                  {state.drivers.map((driver) => {
                    const licenceStatus = getLicenceStatus(driver.licenseExpiryDate);

                    return (
                      <tr key={driver.id}>
                        <td className="px-5 py-4 text-sm text-text-primary">
                          <div>
                            <p className="font-semibold">{driver.name}</p>
                            <p className="text-text-secondary">{driver.contactNumber || 'No contact number'}</p>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm text-text-primary">
                          <p className="font-medium">{driver.licenseNumber}</p>
                          <p className="text-text-secondary">{driver.licenseCategory || 'Unspecified category'}</p>
                        </td>
                        <td className="px-5 py-4"><StatusBadge status={driver.status} /></td>
                        <td className="px-5 py-4 text-sm text-text-primary">
                          <p>{formatDate(driver.licenseExpiryDate)}</p>
                          <p className={`mt-1 ${
                            licenceStatus.tone === 'error'
                              ? 'text-red-700'
                              : licenceStatus.tone === 'warning'
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}>
                            {licenceStatus.label}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-sm text-text-primary">{driver.safetyScore}</td>
                        <td className="px-5 py-4 text-sm text-text-primary">{driver.region || 'Unassigned'}</td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-2">
                            <Link to={`/drivers/${driver.id}`} className="inline-flex min-h-[36px] items-center rounded-[10px] border border-border px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-stone-50 focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2">
                              Details
                            </Link>
                            {canManageDrivers ? (
                              <>
                                <Button variant="secondary" className="min-h-[36px] gap-2 px-3 py-2" onClick={() => startEdit(driver)}>
                                  <Pencil className="h-4 w-4" />
                                  Edit
                                </Button>
                                <Button variant="danger" className="min-h-[36px] gap-2 px-3 py-2" onClick={() => setConfirmState({ isOpen: true, driver, isPending: false })}>
                                  <Trash2 className="h-4 w-4" />
                                  Archive
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <EmptyState title="No drivers found" message="Adjust filters or register a new driver to populate the list." />
            </div>
          )}
        </SurfaceCard>
      ) : null}

      <ConfirmationDialog
        isOpen={confirmState.isOpen}
        title="Archive driver"
        description={confirmState.driver ? `Archive ${confirmState.driver.name}? Drivers with trip history are safely transitioned by the backend.` : ''}
        confirmLabel="Archive driver"
        isPending={confirmState.isPending}
        onCancel={() => setConfirmState({ isOpen: false, driver: null, isPending: false })}
        onConfirm={confirmArchive}
      />
    </div>
  );
}
