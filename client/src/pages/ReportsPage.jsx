import { useCallback, useEffect, useState } from 'react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import FormField from '../components/common/FormField';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SelectInput from '../components/common/SelectInput';
import SurfaceCard from '../components/common/SurfaceCard';
import { getFleetReport, getVehicleReport } from '../services/reportService';
import { getVehicles } from '../services/vehicleService';
import {
  formatCurrency,
  formatDate,
  formatDistanceKm,
  formatNumber,
  formatPercent
} from '../utils/formatters';

function formatMetric(value, formatter, fallback = 'Not enough data') {
  if (value === null || value === undefined) {
    return fallback;
  }

  return formatter(value, fallback);
}

export default function ReportsPage() {
  const [state, setState] = useState({
    loading: true,
    error: null,
    fleet: null,
    vehicles: [],
    selectedVehicleId: '',
    vehicleReport: null,
    vehicleLoading: false
  });

  const loadFleetReport = useCallback(async () => {
    setState(current => ({
      ...current,
      loading: true,
      error: null
    }));

    try {
      const [fleetResponse, vehiclesResponse] = await Promise.all([
        getFleetReport(),
        getVehicles()
      ]);

      const vehicles = vehiclesResponse.data.vehicles || [];
      const selectedVehicleId = state.selectedVehicleId || String(vehicles[0]?.id || '');

      setState(current => ({
        ...current,
        loading: false,
        error: null,
        fleet: fleetResponse.data,
        vehicles,
        selectedVehicleId
      }));
    } catch (error) {
      setState(current => ({
        ...current,
        loading: false,
        error
      }));
    }
  }, [state.selectedVehicleId]);

  const loadVehicleReport = useCallback(async (vehicleId) => {
    if (!vehicleId) {
      setState(current => ({
        ...current,
        vehicleReport: null,
        vehicleLoading: false
      }));
      return;
    }

    setState(current => ({
      ...current,
      vehicleLoading: true,
      error: null
    }));

    try {
      const response = await getVehicleReport(vehicleId);
      setState(current => ({
        ...current,
        vehicleLoading: false,
        vehicleReport: response.data
      }));
    } catch (error) {
      setState(current => ({
        ...current,
        vehicleLoading: false,
        error
      }));
    }
  }, []);

  useEffect(() => {
    loadFleetReport();
  }, [loadFleetReport]);

  useEffect(() => {
    if (state.selectedVehicleId) {
      loadVehicleReport(state.selectedVehicleId);
    }
  }, [loadVehicleReport, state.selectedVehicleId]);

  function selectVehicle(value) {
    setState(current => ({
      ...current,
      selectedVehicleId: value
    }));
  }

  if (state.loading && !state.fleet) {
    return <LoadingState message="Loading reports..." />;
  }

  const fleet = state.fleet || {};
  const vehicleReport = state.vehicleReport;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operational reporting"
        title="Reports"
        description="Review fleet-wide operational metrics and drill into a single vehicle without rendering NaN, Infinity, or raw decimal objects."
        actions={(
          <Button onClick={() => {
            loadFleetReport();
            loadVehicleReport(state.selectedVehicleId);
          }}
          >
            Refresh reports
          </Button>
        )}
      />

      {state.error ? (
        <ErrorState
          title="Reports unavailable"
          message={state.error.message}
          errors={state.error.errors}
          onRetry={() => {
            loadFleetReport();
            loadVehicleReport(state.selectedVehicleId);
          }}
        />
      ) : null}

      {!state.error ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <SurfaceCard className="p-5">
              <p className="text-sm font-medium text-text-secondary">Fleet utilisation</p>
              <p className="mt-3 text-3xl font-semibold text-text-primary">{formatPercent(fleet.fleetUtilization)}</p>
            </SurfaceCard>
            <SurfaceCard className="p-5">
              <p className="text-sm font-medium text-text-secondary">Completed distance</p>
              <p className="mt-3 text-3xl font-semibold text-text-primary">{formatDistanceKm(fleet.totalDistance)}</p>
            </SurfaceCard>
            <SurfaceCard className="p-5">
              <p className="text-sm font-medium text-text-secondary">Fuel consumed</p>
              <p className="mt-3 text-3xl font-semibold text-text-primary">{formatNumber(fleet.totalFuelConsumed, '0')} L</p>
            </SurfaceCard>
            <SurfaceCard className="p-5">
              <p className="text-sm font-medium text-text-secondary">Operational cost</p>
              <p className="mt-3 text-3xl font-semibold text-text-primary">{formatCurrency(fleet.totalOperationalCost)}</p>
            </SurfaceCard>
            <SurfaceCard className="p-5">
              <p className="text-sm font-medium text-text-secondary">Revenue</p>
              <p className="mt-3 text-3xl font-semibold text-text-primary">{formatCurrency(fleet.totalCompletedTripRevenue)}</p>
            </SurfaceCard>
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
            <SurfaceCard className="p-5">
              <h2 className="text-lg font-semibold text-text-primary">Fleet summary</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ['Total active vehicles', fleet.totalNonRetiredVehicles],
                  ['Available vehicles', fleet.availableVehicles],
                  ['On-trip vehicles', fleet.onTripVehicles],
                  ['In-shop vehicles', fleet.inShopVehicles],
                  ['Fuel efficiency', formatMetric(fleet.fuelEfficiency, (value) => `${formatNumber(value)} km/L`)],
                  ['Fuel cost', formatCurrency(fleet.fuelCost)],
                  ['Maintenance cost', formatCurrency(fleet.maintenanceCost)],
                  ['Other expense cost', formatCurrency(fleet.otherExpenseCost)],
                  ['Operational cost', formatCurrency(fleet.totalOperationalCost)],
                  ['Revenue', formatCurrency(fleet.totalCompletedTripRevenue)],
                  ['ROI', formatMetric(fleet.roi, (value) => formatPercent(value * 100))]
                ].map(([label, value]) => (
                  <div key={label} className="rounded-[10px] border border-border bg-stone-50 px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">{label}</p>
                    <p className="mt-2 text-lg font-semibold text-text-primary">{value}</p>
                  </div>
                ))}
              </div>
            </SurfaceCard>

            <SurfaceCard className="p-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">Vehicle report</h2>
                  <p className="mt-1 text-sm text-text-secondary">Select a vehicle to inspect cost and activity detail.</p>
                </div>
                <div className="w-full max-w-sm">
                  <FormField id="report-vehicle" label="Vehicle">
                    <SelectInput id="report-vehicle" value={state.selectedVehicleId} onChange={(event) => selectVehicle(event.target.value)}>
                      <option value="">Select vehicle</option>
                      {state.vehicles.map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.registrationNumber} - {vehicle.name}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                </div>
              </div>

              {state.vehicleLoading ? <LoadingState message="Loading vehicle report..." /> : null}

              {!state.vehicleLoading && vehicleReport ? (
                <div className="mt-5 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-[10px] border border-border bg-stone-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Vehicle</p>
                      <p className="mt-2 text-base font-semibold text-text-primary">{vehicleReport.vehicle.registrationNumber}</p>
                      <p className="mt-1 text-sm text-text-secondary">{vehicleReport.vehicle.name}</p>
                    </div>
                    <div className="rounded-[10px] border border-border bg-stone-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Distance</p>
                      <p className="mt-2 text-base font-semibold text-text-primary">{formatDistanceKm(vehicleReport.totalDistance)}</p>
                    </div>
                    <div className="rounded-[10px] border border-border bg-stone-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Fuel efficiency</p>
                      <p className="mt-2 text-base font-semibold text-text-primary">
                        {formatMetric(vehicleReport.fuelEfficiency, (value) => `${formatNumber(value)} km/L`)}
                      </p>
                    </div>
                    <div className="rounded-[10px] border border-border bg-stone-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Fuel cost</p>
                      <p className="mt-2 text-base font-semibold text-text-primary">{formatCurrency(vehicleReport.fuelCost)}</p>
                    </div>
                    <div className="rounded-[10px] border border-border bg-stone-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Maintenance cost</p>
                      <p className="mt-2 text-base font-semibold text-text-primary">{formatCurrency(vehicleReport.maintenanceCost)}</p>
                    </div>
                    <div className="rounded-[10px] border border-border bg-stone-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">ROI</p>
                      <p className="mt-2 text-base font-semibold text-text-primary">
                        {formatMetric(vehicleReport.roi, (value) => formatPercent(value * 100))}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">Recent trips</h3>
                      <div className="mt-3 space-y-3">
                        {vehicleReport.recentTrips?.length ? vehicleReport.recentTrips.map((trip) => (
                          <div key={trip.id} className="rounded-[10px] border border-border px-4 py-3">
                            <p className="text-sm font-semibold text-text-primary">{trip.tripNumber}</p>
                            <p className="mt-1 text-sm text-text-secondary">{trip.source} to {trip.destination}</p>
                            <p className="mt-1 text-xs text-text-secondary">
                              {formatDistanceKm(trip.actualDistance || trip.plannedDistance)} · Revenue {formatCurrency(trip.revenue)}
                            </p>
                          </div>
                        )) : <EmptyState title="No recent trips" message="Completed trips for this vehicle will appear here." />}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">Recent maintenance</h3>
                      <div className="mt-3 space-y-3">
                        {vehicleReport.recentMaintenance?.length ? vehicleReport.recentMaintenance.map((record) => (
                          <div key={record.id} className="rounded-[10px] border border-border px-4 py-3">
                            <p className="text-sm font-semibold text-text-primary">{record.type}</p>
                            <p className="mt-1 text-sm text-text-secondary">{record.description || 'No description provided.'}</p>
                            <p className="mt-1 text-xs text-text-secondary">
                              {formatDate(record.startDate)} · {formatCurrency(record.cost)}
                            </p>
                          </div>
                        )) : <EmptyState title="No maintenance history" message="Maintenance records for this vehicle will appear here." />}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {!state.vehicleLoading && !vehicleReport ? (
                <div className="mt-5">
                  <EmptyState title="No vehicle selected" message="Choose a vehicle to load its report." />
                </div>
              ) : null}
            </SurfaceCard>
          </div>
        </>
      ) : null}
    </div>
  );
}
