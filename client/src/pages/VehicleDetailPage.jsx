import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import InlineMessage from '../components/common/InlineMessage';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import SurfaceCard from '../components/common/SurfaceCard';
import { hasPermission } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';
import { getVehicle, getVehicleCostSummary } from '../services/vehicleService';
import { formatCurrency, formatDateTime, formatDistanceKm, formatNumber, formatOdometer, formatWeightKg } from '../utils/formatters';

export default function VehicleDetailPage() {
  const { id } = useParams();
  const auth = useAuth();
  const canViewCosts = hasPermission(auth.user, 'vehicleCosts.view');
  const [state, setState] = useState({
    loading: true,
    error: null,
    vehicle: null,
    costSummary: null
  });

  const loadVehicle = useCallback(async () => {
      setState({
        loading: true,
        error: null,
        vehicle: null,
        costSummary: null
      });

      try {
        const vehicleResponse = await getVehicle(id);
        const costResponse = canViewCosts ? await getVehicleCostSummary(id) : { data: null };

        setState({
          loading: false,
          error: null,
          vehicle: vehicleResponse.data.vehicle,
          costSummary: costResponse.data
        });
      } catch (error) {
        setState({
          loading: false,
          error,
          vehicle: null,
          costSummary: null
        });
      }
  }, [canViewCosts, id]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadVehicle();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadVehicle]);

  if (state.loading) {
    return <LoadingState message="Loading vehicle details..." />;
  }

  if (state.error) {
    return <ErrorState title="Vehicle unavailable" message={state.error.message} />;
  }

  const { vehicle, costSummary } = state;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Fleet asset"
        title={vehicle.registrationNumber}
        description={`${vehicle.name} · ${vehicle.type || 'Unspecified type'} · ${vehicle.region || 'Unassigned region'}`}
        actions={<Link to="/vehicles"><Button variant="secondary">Back to vehicles</Button></Link>}
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SurfaceCard className="p-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-text-secondary">Status</p>
              <div className="mt-2"><StatusBadge status={vehicle.status} /></div>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Capacity</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{formatWeightKg(vehicle.maximumLoadCapacity)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Odometer</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{formatOdometer(vehicle.odometer)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Acquisition cost</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{formatCurrency(vehicle.acquisitionCost)}</p>
            </div>
          </div>

          <div className="mt-6">
            {vehicle.status === 'IN_SHOP' ? (
              <InlineMessage tone="warning">In Shop vehicles are unavailable for dispatch and should not appear in eligible trip selections.</InlineMessage>
            ) : null}
            {vehicle.status === 'ON_TRIP' ? (
              <InlineMessage tone="info">This vehicle is currently assigned to an active trip.</InlineMessage>
            ) : null}
            {vehicle.status === 'RETIRED' ? (
              <InlineMessage tone="warning">Retired vehicles remain visible for history but operational actions should remain disabled.</InlineMessage>
            ) : null}
          </div>
        </SurfaceCard>

        {canViewCosts ? (
          <SurfaceCard className="p-5">
            <h2 className="text-lg font-semibold text-text-primary">Cost summary</h2>
            {costSummary ? (
              <dl className="mt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <dt className="text-sm text-text-secondary">Fuel cost</dt>
                  <dd className="text-sm font-semibold text-text-primary">{formatCurrency(costSummary.totalFuelCost)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sm text-text-secondary">Maintenance cost</dt>
                  <dd className="text-sm font-semibold text-text-primary">{formatCurrency(costSummary.totalMaintenanceCost)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sm text-text-secondary">Other expenses</dt>
                  <dd className="text-sm font-semibold text-text-primary">{formatCurrency(costSummary.totalOtherExpenses)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sm text-text-secondary">Operational cost</dt>
                  <dd className="text-sm font-semibold text-text-primary">{formatCurrency(costSummary.totalOperationalCost)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sm text-text-secondary">Completed-trip revenue</dt>
                  <dd className="text-sm font-semibold text-text-primary">{formatCurrency(costSummary.totalCompletedTripRevenue)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <dt className="text-sm text-text-secondary">ROI</dt>
                  <dd className="text-sm font-semibold text-text-primary">
                    {costSummary.roi === null ? 'Not enough data' : formatNumber(costSummary.roi)}
                  </dd>
                </div>
              </dl>
            ) : (
              <EmptyState title="Cost summary unavailable" message="This role cannot load vehicle cost summaries." />
            )}
          </SurfaceCard>
        ) : null}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <SurfaceCard className="overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Recent trips</h2>
          </div>
          {vehicle.trips?.length ? (
            <div className="divide-y divide-border">
              {vehicle.trips.map((trip) => (
                <div key={trip.id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{trip.tripNumber}</p>
                    <p className="mt-1 text-sm text-text-secondary">
                      {trip.source} → {trip.destination} · {formatDistanceKm(trip.plannedDistance)}
                    </p>
                  </div>
                  <StatusBadge status={trip.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState title="No trip history" message="No recent trips were returned for this vehicle." />
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Operational records</h2>
          </div>
          <div className="space-y-5 p-5">
            <div>
              <p className="text-sm font-semibold text-text-primary">Maintenance logs</p>
              <p className="mt-1 text-sm text-text-secondary">{vehicle.maintenanceLogs?.length || 0} record(s)</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">Fuel logs</p>
              <p className="mt-1 text-sm text-text-secondary">{vehicle.fuelLogs?.length || 0} record(s)</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">Expense logs</p>
              <p className="mt-1 text-sm text-text-secondary">{vehicle.expenses?.length || 0} record(s)</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">Last updated</p>
              <p className="mt-1 text-sm text-text-secondary">{formatDateTime(vehicle.updatedAt)}</p>
            </div>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}
