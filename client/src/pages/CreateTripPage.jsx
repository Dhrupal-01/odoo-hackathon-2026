import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import ErrorState from '../components/common/ErrorState';
import FormField from '../components/common/FormField';
import InlineMessage from '../components/common/InlineMessage';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SelectInput from '../components/common/SelectInput';
import SurfaceCard from '../components/common/SurfaceCard';
import TextInput from '../components/common/TextInput';
import { useToast } from '../hooks/useToast';
import { getDispatchEligibleDrivers } from '../services/driverService';
import { createTrip } from '../services/tripService';
import { getDispatchEligibleVehicles } from '../services/vehicleService';
import { formatDate, formatWeightKg } from '../utils/formatters';

const EMPTY_FORM = {
  source: '',
  destination: '',
  vehicleId: '',
  driverId: '',
  cargoWeight: '',
  plannedDistance: ''
};

export default function CreateTripPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [resourcesState, setResourcesState] = useState({
    loading: true,
    error: null,
    vehicles: [],
    drivers: []
  });
  const [formState, setFormState] = useState({
    values: EMPTY_FORM,
    fieldErrors: {},
    formError: '',
    isSubmitting: false
  });

  const loadEligibilityData = useCallback(async () => {
      setResourcesState({
        loading: true,
        error: null,
        vehicles: [],
        drivers: []
      });

      try {
        const [vehicleResponse, driverResponse] = await Promise.all([
          getDispatchEligibleVehicles(),
          getDispatchEligibleDrivers()
        ]);

        setResourcesState({
          loading: false,
          error: null,
          vehicles: vehicleResponse.data.vehicles || [],
          drivers: driverResponse.data.drivers || []
        });
      } catch (error) {
        setResourcesState({
          loading: false,
          error,
          vehicles: [],
          drivers: []
        });
      }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadEligibilityData();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadEligibilityData]);

  function updateField(field, value) {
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

  const selectedVehicle = useMemo(
    () => resourcesState.vehicles.find(vehicle => String(vehicle.id) === formState.values.vehicleId),
    [formState.values.vehicleId, resourcesState.vehicles]
  );

  const selectedDriver = useMemo(
    () => resourcesState.drivers.find(driver => String(driver.id) === formState.values.driverId),
    [formState.values.driverId, resourcesState.drivers]
  );

  const remainingCapacity = selectedVehicle
    ? Number(selectedVehicle.maximumLoadCapacity) - Number(formState.values.cargoWeight || 0)
    : null;

  function validateForm() {
    const errors = {};
    const { values } = formState;

    if (!values.source.trim()) {
      errors.source = 'Source is required.';
    }

    if (!values.destination.trim()) {
      errors.destination = 'Destination is required.';
    }

    if (!values.vehicleId) {
      errors.vehicleId = 'Select an eligible vehicle.';
    }

    if (!values.driverId) {
      errors.driverId = 'Select an eligible driver.';
    }

    if (values.cargoWeight === '' || Number(values.cargoWeight) <= 0) {
      errors.cargoWeight = 'Cargo weight must be greater than zero.';
    }

    if (values.plannedDistance === '' || Number(values.plannedDistance) <= 0) {
      errors.plannedDistance = 'Planned distance must be greater than zero.';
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

    try {
      const response = await createTrip({
        source: formState.values.source.trim(),
        destination: formState.values.destination.trim(),
        vehicleId: Number(formState.values.vehicleId),
        driverId: Number(formState.values.driverId),
        cargoWeight: Number(formState.values.cargoWeight),
        plannedDistance: Number(formState.values.plannedDistance)
      });

      showToast({
        title: 'Draft trip created',
        message: `${response.data.trip.tripNumber} is ready for dispatch readiness evaluation.`
      });

      navigate(`/trips/${response.data.trip.id}`);
    } catch (error) {
      setFormState(current => ({
        ...current,
        isSubmitting: false,
        fieldErrors: error.fieldErrors || {},
        formError: error.message
      }));
    }
  }

  if (resourcesState.loading) {
    return <LoadingState message="Loading dispatch-eligible resources..." />;
  }

  if (resourcesState.error) {
    return <ErrorState title="Trip creation unavailable" message={resourcesState.error.message} />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Trip workflow"
        title="Create draft trip"
        description="Use only backend-provided eligible vehicles and drivers. The readiness engine will validate the draft immediately after creation."
      />

      <SurfaceCard className="p-5">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <FormField id="trip-source" label="Source" required error={formState.fieldErrors.source}>
              <TextInput id="trip-source" value={formState.values.source} onChange={(event) => updateField('source', event.target.value)} />
            </FormField>
            <FormField id="trip-destination" label="Destination" required error={formState.fieldErrors.destination}>
              <TextInput id="trip-destination" value={formState.values.destination} onChange={(event) => updateField('destination', event.target.value)} />
            </FormField>
            <FormField id="trip-vehicle" label="Eligible vehicle" required error={formState.fieldErrors.vehicleId}>
              <SelectInput id="trip-vehicle" value={formState.values.vehicleId} onChange={(event) => updateField('vehicleId', event.target.value)}>
                <option value="">Select a vehicle</option>
                {resourcesState.vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.registrationNumber} · {vehicle.name} · {formatWeightKg(vehicle.maximumLoadCapacity)}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <FormField id="trip-driver" label="Eligible driver" required error={formState.fieldErrors.driverId}>
              <SelectInput id="trip-driver" value={formState.values.driverId} onChange={(event) => updateField('driverId', event.target.value)}>
                <option value="">Select a driver</option>
                {resourcesState.drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name} · {driver.licenseCategory || 'Category unavailable'} · Valid until {formatDate(driver.licenseExpiryDate)} · Safety {driver.safetyScore}
                  </option>
                ))}
              </SelectInput>
            </FormField>
            <FormField id="trip-cargoWeight" label="Cargo weight (kg)" required error={formState.fieldErrors.cargoWeight}>
              <TextInput id="trip-cargoWeight" type="number" min="0" step="0.01" value={formState.values.cargoWeight} onChange={(event) => updateField('cargoWeight', event.target.value)} />
            </FormField>
            <FormField id="trip-plannedDistance" label="Planned distance (km)" required error={formState.fieldErrors.plannedDistance}>
              <TextInput id="trip-plannedDistance" type="number" min="0" step="0.01" value={formState.values.plannedDistance} onChange={(event) => updateField('plannedDistance', event.target.value)} />
            </FormField>
          </div>

          {selectedVehicle ? (
            <InlineMessage tone={remainingCapacity !== null && remainingCapacity < 0 ? 'warning' : 'info'}>
              Vehicle capacity: {formatWeightKg(selectedVehicle.maximumLoadCapacity)} · Entered cargo: {formatWeightKg(formState.values.cargoWeight || 0)} · Remaining capacity: {formatWeightKg(remainingCapacity)}
            </InlineMessage>
          ) : null}

          {selectedDriver ? (
            <InlineMessage tone="info">
              Driver licence valid until {formatDate(selectedDriver.licenseExpiryDate)} · Category {selectedDriver.licenseCategory || 'Unavailable'} · Safety score {selectedDriver.safetyScore}
            </InlineMessage>
          ) : null}

          {formState.formError ? (
            <InlineMessage tone="error">{formState.formError}</InlineMessage>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? 'Creating draft...' : 'Create draft trip'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/trips')}>
              Cancel
            </Button>
          </div>
        </form>
      </SurfaceCard>
    </div>
  );
}
