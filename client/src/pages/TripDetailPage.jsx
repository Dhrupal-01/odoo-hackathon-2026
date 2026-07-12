import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../components/common/Button';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import FormField from '../components/common/FormField';
import InlineMessage from '../components/common/InlineMessage';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import SurfaceCard from '../components/common/SurfaceCard';
import TextInput from '../components/common/TextInput';
import { hasPermission } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { cancelTrip, completeTrip, dispatchTrip, getTrip, getTripReadiness } from '../services/tripService';
import { formatCurrency, formatDateTime, formatDistanceKm, formatWeightKg } from '../utils/formatters';

const EMPTY_COMPLETE_FORM = {
  actualDistance: '',
  finalOdometer: '',
  revenue: ''
};

function getReadinessSummaryForStatus(status) {
  if (status === 'DISPATCHED') {
    return 'This trip is already dispatched. Dispatch readiness checks are only required while a trip is in draft.';
  }

  if (status === 'COMPLETED') {
    return 'This trip has already been completed. Dispatch readiness is no longer applicable.';
  }

  if (status === 'CANCELLED') {
    return 'This trip has been cancelled. Dispatch readiness is no longer applicable.';
  }

  return 'Dispatch readiness is only available while a trip is in draft.';
}

export default function TripDetailPage() {
  const { id } = useParams();
  const auth = useAuth();
  const { showToast } = useToast();
  const canManageTrips = hasPermission(auth.user, 'trips.manage');
  const [tripState, setTripState] = useState({
    loading: true,
    error: null,
    trip: null
  });
  const [readinessState, setReadinessState] = useState({
    loading: true,
    error: null,
    result: null
  });
  const [dispatchPending, setDispatchPending] = useState(false);
  const [completeState, setCompleteState] = useState({
    values: EMPTY_COMPLETE_FORM,
    fieldErrors: {},
    formError: '',
    isSubmitting: false
  });
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelPending, setCancelPending] = useState(false);

  const loadReadiness = useCallback(async () => {
    if (!canManageTrips) {
      setReadinessState({
        loading: false,
        error: null,
        result: null
      });
      return;
    }

    setReadinessState({
      loading: true,
      error: null,
      result: null
    });

    try {
      const response = await getTripReadiness(id);
      setReadinessState({
        loading: false,
        error: null,
        result: response.data
      });
    } catch (error) {
      setReadinessState({
        loading: false,
        error,
        result: null
      });
    }
  }, [canManageTrips, id]);

  const loadTrip = useCallback(async () => {
    setTripState(current => ({
      ...current,
      loading: true,
      error: null
    }));

    try {
      const response = await getTrip(id);
      const nextTrip = response.data.trip;

      setTripState({
        loading: false,
        error: null,
        trip: nextTrip
      });

      if (nextTrip.status === 'DRAFT' && canManageTrips) {
        await loadReadiness();
      } else {
        setReadinessState({
          loading: false,
          error: null,
          result: null
        });
      }
    } catch (error) {
      setTripState({
        loading: false,
        error,
        trip: null
      });
      setReadinessState({
        loading: false,
        error: null,
        result: null
      });
    }
  }, [canManageTrips, id, loadReadiness]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadTrip();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadTrip]);

  const trip = tripState.trip;
  const canDispatch = canManageTrips && trip?.status === 'DRAFT' && readinessState.result?.ready && !readinessState.loading && !dispatchPending;
  const canComplete = canManageTrips && trip?.status === 'DISPATCHED';
  const canCancel = canManageTrips && (trip?.status === 'DRAFT' || trip?.status === 'DISPATCHED');
  const canRefreshReadiness = canManageTrips && trip?.status === 'DRAFT';

  const startingOdometer = useMemo(() => {
    const vehicleOdometer = Number(trip?.vehicle?.odometer);
    return Number.isFinite(vehicleOdometer) ? vehicleOdometer : null;
  }, [trip?.vehicle?.odometer]);

  function updateCompleteField(field, value) {
    setCompleteState(current => ({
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

  async function refreshTripWorkflowData() {
    await loadTrip();
  }

  async function handleDispatch() {
    setDispatchPending(true);

    try {
      await dispatchTrip(id);
      showToast({
        title: 'Trip dispatched',
        message: 'Trip, vehicle, and driver state were refreshed from the backend.'
      });
      await refreshTripWorkflowData();
    } catch (error) {
      showToast({
        title: 'Dispatch blocked',
        message: error.message,
        tone: 'error'
      });
    } finally {
      setDispatchPending(false);
    }
  }

  function validateCompletion() {
    const errors = {};

    if (completeState.values.finalOdometer === '') {
      errors.finalOdometer = 'Final odometer is required.';
    }

    if (completeState.values.finalOdometer !== '' && Number(completeState.values.finalOdometer) < 0) {
      errors.finalOdometer = 'Final odometer cannot be negative.';
    }

    if (
      startingOdometer !== null &&
      completeState.values.finalOdometer !== '' &&
      Number(completeState.values.finalOdometer) < startingOdometer
    ) {
      errors.finalOdometer = 'Final odometer cannot be lower than the current vehicle odometer.';
    }

    if (completeState.values.actualDistance !== '' && Number(completeState.values.actualDistance) <= 0) {
      errors.actualDistance = 'Actual distance must be greater than zero when provided.';
    }

    if (completeState.values.revenue !== '' && Number(completeState.values.revenue) < 0) {
      errors.revenue = 'Revenue cannot be negative.';
    }

    return errors;
  }

  async function handleComplete(event) {
    event.preventDefault();

    const errors = validateCompletion();
    if (Object.keys(errors).length > 0) {
      setCompleteState(current => ({
        ...current,
        fieldErrors: errors
      }));
      return;
    }

    setCompleteState(current => ({
      ...current,
      isSubmitting: true,
      formError: ''
    }));

    const payload = {
      actualDistance: completeState.values.actualDistance === '' ? undefined : Number(completeState.values.actualDistance),
      finalOdometer: Number(completeState.values.finalOdometer),
      revenue: completeState.values.revenue === '' ? undefined : Number(completeState.values.revenue)
    };

    try {
      await completeTrip(id, payload);
      showToast({
        title: 'Trip completed',
        message: 'Trip, driver, and vehicle status were refreshed successfully.'
      });
      setCompleteState({
        values: EMPTY_COMPLETE_FORM,
        fieldErrors: {},
        formError: '',
        isSubmitting: false
      });
      await refreshTripWorkflowData();
    } catch (error) {
      setCompleteState(current => ({
        ...current,
        isSubmitting: false,
        fieldErrors: error.fieldErrors || {},
        formError: error.message
      }));
    }
  }

  async function handleCancelTrip() {
    setCancelPending(true);

    try {
      await cancelTrip(id);
      setCancelDialogOpen(false);
      showToast({
        title: 'Trip cancelled',
        message: 'Trip status and related resource state were refreshed from the backend.'
      });
      await refreshTripWorkflowData();
    } catch (error) {
      showToast({
        title: 'Trip cancellation failed',
        message: error.message,
        tone: 'error'
      });
    } finally {
      setCancelPending(false);
    }
  }

  if (tripState.loading && !trip) {
    return <LoadingState message="Loading trip details..." />;
  }

  if (tripState.error && !trip) {
    return <ErrorState title="Trip unavailable" message={tripState.error.message} errors={tripState.error.errors} />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Trip detail"
        title={trip.tripNumber}
        description={`${trip.source} -> ${trip.destination} · Created by ${trip.createdBy?.name || 'Unknown user'}`}
        actions={(
          <div className="flex flex-wrap gap-3">
            <Link to="/trips"><Button variant="secondary">Back to trips</Button></Link>
            {canRefreshReadiness ? (
              <Button variant="secondary" onClick={loadReadiness} disabled={readinessState.loading}>
                {readinessState.loading ? 'Checking...' : 'Refresh readiness'}
              </Button>
            ) : null}
            {canManageTrips ? (
              <Button onClick={handleDispatch} disabled={!canDispatch}>
                {dispatchPending ? 'Dispatching...' : 'Dispatch'}
              </Button>
            ) : null}
            {canCancel ? (
              <Button variant="danger" onClick={() => setCancelDialogOpen(true)} disabled={cancelPending}>
                Cancel trip
              </Button>
            ) : null}
          </div>
        )}
      />

      {!canManageTrips ? (
        <InlineMessage tone="info">
          You can review trip details here. Readiness checks and lifecycle actions are available to dispatchers only.
        </InlineMessage>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SurfaceCard className="p-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-text-secondary">Status</p>
              <div className="mt-2"><StatusBadge status={trip.status} /></div>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Cargo</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{formatWeightKg(trip.cargoWeight)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Planned distance</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{formatDistanceKm(trip.plannedDistance)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Revenue</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{formatCurrency(trip.revenue)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Vehicle</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">
                {trip.vehicle?.registrationNumber} · {trip.vehicle?.name}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Driver</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{trip.driver?.name}</p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <h2 className="text-lg font-semibold text-text-primary">Dispatch readiness</h2>
          {!canManageTrips ? (
            <div className="mt-5">
              <InlineMessage tone="info">
                Dispatch readiness is restricted to dispatcher workflows.
              </InlineMessage>
            </div>
          ) : trip.status !== 'DRAFT' ? (
            <div className="mt-5">
              <InlineMessage tone="info">
                {getReadinessSummaryForStatus(trip.status)}
              </InlineMessage>
            </div>
          ) : readinessState.loading ? (
            <LoadingState message="Running backend readiness checks..." />
          ) : readinessState.error ? (
            <ErrorState title="Readiness unavailable" message={readinessState.error.message} errors={readinessState.error.errors} onRetry={loadReadiness} />
          ) : readinessState.result ? (
            <div className="mt-5 space-y-4">
              <InlineMessage tone={readinessState.result.ready ? 'success' : 'error'}>
                {readinessState.result.ready ? 'Ready to dispatch' : 'Dispatch blocked'}
              </InlineMessage>
              <div className="space-y-3">
                {readinessState.result.checks.map((check) => (
                  <div key={check.code} className={`rounded-[10px] border px-4 py-3 ${
                    check.passed ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'
                  }`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className={`text-sm font-semibold ${check.passed ? 'text-emerald-950' : 'text-red-950'}`}>
                          {check.passed ? 'Passed' : 'Blocked'} · {check.code}
                        </p>
                        <p className={`mt-1 text-sm ${check.passed ? 'text-emerald-900' : 'text-red-900'}`}>
                          {check.message}
                        </p>
                        {check.context ? (
                          <div className="mt-2 text-xs text-text-secondary">
                            {Object.entries(check.context).map(([key, value]) => (
                              <p key={key}>{key}: {String(value)}</p>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <StatusBadge status={check.passed ? 'available' : 'error'} label={check.passed ? 'Pass' : 'Fail'} />
                    </div>
                  </div>
                ))}
              </div>
              {readinessState.result.blockingReasons?.length ? (
                <InlineMessage tone="error">
                  {readinessState.result.blockingReasons.join(' ')}
                </InlineMessage>
              ) : null}
            </div>
          ) : null}
        </SurfaceCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SurfaceCard className="p-5">
          <h2 className="text-lg font-semibold text-text-primary">Lifecycle timestamps</h2>
          <dl className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <dt className="text-sm text-text-secondary">Created</dt>
              <dd className="text-sm font-semibold text-text-primary">{formatDateTime(trip.createdAt)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-sm text-text-secondary">Dispatched</dt>
              <dd className="text-sm font-semibold text-text-primary">{formatDateTime(trip.dispatchedAt)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-sm text-text-secondary">Completed</dt>
              <dd className="text-sm font-semibold text-text-primary">{formatDateTime(trip.completedAt)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-sm text-text-secondary">Cancelled</dt>
              <dd className="text-sm font-semibold text-text-primary">{formatDateTime(trip.cancelledAt)}</dd>
            </div>
          </dl>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <h2 className="text-lg font-semibold text-text-primary">Complete trip</h2>
          {canComplete ? (
            <form className="mt-5 space-y-4" onSubmit={handleComplete}>
              <FormField id="actualDistance" label="Actual distance (km)" error={completeState.fieldErrors.actualDistance}>
                <TextInput id="actualDistance" type="number" min="0" step="0.01" value={completeState.values.actualDistance} onChange={(event) => updateCompleteField('actualDistance', event.target.value)} />
              </FormField>
              <FormField id="finalOdometer" label="Final odometer (km)" required error={completeState.fieldErrors.finalOdometer}>
                <TextInput id="finalOdometer" type="number" min="0" step="0.01" value={completeState.values.finalOdometer} onChange={(event) => updateCompleteField('finalOdometer', event.target.value)} />
              </FormField>
              <FormField id="revenue" label="Revenue" error={completeState.fieldErrors.revenue}>
                <TextInput id="revenue" type="number" min="0" step="0.01" value={completeState.values.revenue} onChange={(event) => updateCompleteField('revenue', event.target.value)} />
              </FormField>
              {completeState.formError ? (
                <InlineMessage tone="error">{completeState.formError}</InlineMessage>
              ) : null}
              <Button type="submit" disabled={completeState.isSubmitting}>
                {completeState.isSubmitting ? 'Completing...' : 'Complete trip'}
              </Button>
            </form>
          ) : (
            <EmptyState title="Completion unavailable" message={canManageTrips ? 'Only dispatched trips can be completed through the current backend contract.' : 'Trip completion is available to dispatchers only.'} />
          )}
        </SurfaceCard>
      </div>

      <ConfirmationDialog
        isOpen={cancelDialogOpen}
        title="Cancel trip"
        description="Cancel this trip? Draft and dispatched trips will be updated by the backend according to their current lifecycle state."
        confirmLabel="Cancel trip"
        isPending={cancelPending}
        onCancel={() => setCancelDialogOpen(false)}
        onConfirm={handleCancelTrip}
      />
    </div>
  );
}
