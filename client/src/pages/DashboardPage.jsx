import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ActivitySquare,
  AlertTriangle,
  CarFront,
  Clock3,
  Truck,
  Users
} from 'lucide-react';
import { hasPermission } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';
import { getDashboardActivity, getDashboardAlerts, getDashboardSummary } from '../services/dashboardService';
import { getTrips } from '../services/tripService';
import { getVehicles } from '../services/vehicleService';
import { formatCurrency, formatDateTime, formatInteger, formatPercent } from '../utils/formatters';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import KpiCard from '../components/common/KpiCard';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SelectInput from '../components/common/SelectInput';
import StatusBadge from '../components/common/StatusBadge';
import SurfaceCard from '../components/common/SurfaceCard';

const INITIAL_FILTERS = {
  type: '',
  status: '',
  region: ''
};

export default function DashboardPage() {
  const auth = useAuth();
  const canViewTrips = hasPermission(auth.user, 'trips.view');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [state, setState] = useState({
    loading: true,
    error: null,
    summary: null,
    alerts: null,
    activity: [],
    activeTrips: [],
    filterOptions: {
      types: [],
      regions: []
    }
  });

  const loadDashboard = useCallback(async (nextFilters = filters) => {
    setState(current => ({
      ...current,
      loading: true,
      error: null
    }));

    try {
      const requests = [
        getDashboardSummary(nextFilters),
        getDashboardAlerts(nextFilters),
        getDashboardActivity(),
        getVehicles()
      ];

      if (canViewTrips) {
        requests.push(getTrips({ status: 'DISPATCHED' }));
      }

      const responses = await Promise.all(requests);
      const [summaryResponse, alertsResponse, activityResponse, vehiclesResponse] = responses;
      const activeTripsResponse = canViewTrips ? responses[4] : null;

      const vehicles = vehiclesResponse.data.vehicles || [];
      const types = [...new Set(vehicles.map(vehicle => vehicle.type).filter(Boolean))].sort();
      const regions = [...new Set(vehicles.map(vehicle => vehicle.region).filter(Boolean))].sort();

      setState({
        loading: false,
        error: null,
        summary: summaryResponse.data,
        alerts: alertsResponse.data,
        activity: activityResponse.data.records || [],
        activeTrips: activeTripsResponse?.data?.trips || [],
        filterOptions: { types, regions }
      });
    } catch (error) {
      setState(current => ({
        ...current,
        loading: false,
        error
      }));
    }
  }, [canViewTrips, filters]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadDashboard(filters);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [filters, loadDashboard]);

  function updateFilter(field, value) {
    const nextFilters = {
      ...filters,
      [field]: value
    };

    setFilters(nextFilters);
  }

  function applyFilters() {
    loadDashboard(filters);
  }

  function resetFilters() {
    setFilters(INITIAL_FILTERS);
    loadDashboard(INITIAL_FILTERS);
  }

  if (state.loading && !state.summary) {
    return <LoadingState message="Loading live dashboard metrics..." />;
  }

  if (state.error && !state.summary) {
    return (
      <ErrorState
        title="Dashboard unavailable"
        message={state.error.message}
        errors={state.error.errors}
        onRetry={() => loadDashboard(filters)}
      />
    );
  }

  const summary = state.summary || {};
  const alerts = state.alerts || {
    expiredLicences: [],
    expiringLicences: [],
    activeMaintenance: []
  };
  const quickActions = [
    hasPermission(auth.user, 'vehicles.manage') ? { label: 'Register Vehicle', path: '/vehicles' } : null,
    hasPermission(auth.user, 'maintenance.manage') ? { label: 'Create Maintenance', path: '/maintenance' } : null,
    hasPermission(auth.user, 'trips.manage') ? { label: 'Create Trip', path: '/trips/new' } : null,
    canViewTrips ? { label: 'View Active Trips', path: '/trips' } : null,
    hasPermission(auth.user, 'drivers.manage') ? { label: 'Add Driver', path: '/drivers' } : null,
    hasPermission(auth.user, 'finance.manage') ? { label: 'Add Fuel Log', path: '/finance' } : null,
    hasPermission(auth.user, 'finance.manage') ? { label: 'Add Expense', path: '/finance' } : null,
    hasPermission(auth.user, 'reports.view') ? { label: 'View Reports', path: '/reports' } : null
  ].filter(Boolean);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operations overview"
        title="Dashboard"
        description="Monitor live fleet readiness, utilisation, active alerts, and recent operational activity from the backend."
        actions={(
          <>
            <Button variant="secondary" onClick={resetFilters}>
              Reset filters
            </Button>
            <Button onClick={applyFilters}>
              Refresh dashboard
            </Button>
          </>
        )}
      />

      <SurfaceCard className="p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary" htmlFor="dashboard-type">
              Vehicle type
            </label>
            <SelectInput id="dashboard-type" value={filters.type} onChange={(event) => updateFilter('type', event.target.value)}>
              <option value="">All types</option>
              {state.filterOptions.types.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </SelectInput>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary" htmlFor="dashboard-status">
              Vehicle status
            </label>
            <SelectInput id="dashboard-status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="ON_TRIP">ON_TRIP</option>
              <option value="IN_SHOP">IN_SHOP</option>
              <option value="RETIRED">RETIRED</option>
            </SelectInput>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary" htmlFor="dashboard-region">
              Region
            </label>
            <SelectInput id="dashboard-region" value={filters.region} onChange={(event) => updateFilter('region', event.target.value)}>
              <option value="">All regions</option>
              {state.filterOptions.regions.map((region) => (
                <option key={region} value={region}>{region}</option>
              ))}
            </SelectInput>
          </div>
        </div>
      </SurfaceCard>

      {state.error ? (
        <ErrorState
          title="Latest refresh failed"
          message={state.error.message}
          errors={state.error.errors}
          onRetry={() => loadDashboard(filters)}
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active Vehicles" value={formatInteger(summary.activeVehicles)} icon={CarFront} />
        <KpiCard label="Available Vehicles" value={formatInteger(summary.availableVehicles)} icon={Truck} />
        <KpiCard label="Vehicles in Maintenance" value={formatInteger(summary.vehiclesInMaintenance)} icon={AlertTriangle} />
        <KpiCard label="Active Trips" value={formatInteger(summary.activeTrips)} icon={ActivitySquare} />
        <KpiCard label="Pending Trips" value={formatInteger(summary.pendingTrips)} icon={Clock3} />
        <KpiCard label="Drivers On Duty" value={formatInteger(summary.driversOnDuty)} icon={Users} />
        <KpiCard label="Fleet Utilisation" value={formatPercent(summary.fleetUtilizationPercentage)} />
        <KpiCard label="Total Operational Cost" value={formatCurrency(summary.totalOperationalCost)} />
      </div>

      <SurfaceCard className="overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold text-text-primary">Role-aware quick actions</h2>
          <p className="mt-1 text-sm text-text-secondary">Shortcuts based on your current TransitOps role.</p>
        </div>
        <div className="flex flex-wrap gap-3 p-5">
          {quickActions.map((action) => (
            <Link
              key={`${action.path}-${action.label}`}
              to={action.path}
              className="inline-flex min-h-[40px] items-center rounded-[10px] border border-border px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-stone-50 focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </SurfaceCard>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SurfaceCard className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Active trips</h2>
            <p className="mt-1 text-sm text-text-secondary">Dispatched trips currently in progress.</p>
          </div>
          <div className="divide-y divide-border">
            {!canViewTrips ? (
              <div className="p-5">
                <EmptyState title="Trips hidden for this role" message="Your role can still view dashboard summaries without direct trip-list access." />
              </div>
            ) : state.activeTrips.length ? state.activeTrips.map((trip) => (
              <div key={trip.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{trip.tripNumber}</p>
                    <p className="mt-1 text-sm text-text-secondary">{trip.source} to {trip.destination}</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      {trip.vehicle?.registrationNumber} · {trip.driver?.name}
                    </p>
                  </div>
                  <StatusBadge status={trip.status} />
                </div>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState title="No active trips" message="No dispatched trips are currently active." />
              </div>
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Operational alerts</h2>
            <p className="mt-1 text-sm text-text-secondary">Live licence and maintenance alerts from the backend.</p>
          </div>
          <div className="space-y-5 p-5">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Expired licences</h3>
              <div className="mt-3 space-y-3">
                {alerts.expiredLicences?.length ? alerts.expiredLicences.map((driver) => (
                  <div key={`expired-${driver.id}`} className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-red-950">{driver.name}</p>
                        <p className="text-sm text-red-900">{driver.licenseNumber}</p>
                      </div>
                      <StatusBadge status="SUSPENDED" label="Expired licence" />
                    </div>
                  </div>
                )) : <EmptyState title="No expired licences" message="No currently expired licences were returned for the selected filter set." />}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-text-primary">Expiring soon</h3>
              <div className="mt-3 space-y-3">
                {alerts.expiringLicences?.length ? alerts.expiringLicences.map((driver) => (
                  <div key={`expiring-${driver.id}`} className="rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-amber-950">{driver.name}</p>
                        <p className="text-sm text-amber-900">{driver.licenseNumber}</p>
                      </div>
                      <StatusBadge status="checking" label="Expiring soon" />
                    </div>
                  </div>
                )) : <EmptyState title="No upcoming expiries" message="No licence expiries were returned within the next 30 days." />}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-text-primary">Active maintenance</h3>
              <div className="mt-3 space-y-3">
                {alerts.activeMaintenance?.length ? alerts.activeMaintenance.map((maintenance) => (
                  <div key={maintenance.id} className="rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-amber-950">{maintenance.vehicle?.registrationNumber}</p>
                        <p className="text-sm text-amber-900">{maintenance.type}</p>
                      </div>
                      <StatusBadge status="IN_SHOP" label="Active maintenance" />
                    </div>
                  </div>
                )) : <EmptyState title="No active maintenance" message="No maintenance alerts are currently active for the selected filter set." />}
              </div>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard className="overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Recent activity</h2>
            <p className="mt-1 text-sm text-text-secondary">Latest activity records from the operations log.</p>
          </div>
          <div className="divide-y divide-border">
            {state.activity.length ? state.activity.map((record) => (
              <div key={record.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">{record.description}</p>
                    <p className="mt-1 text-sm text-text-secondary">
                      {record.user?.name || 'System'} · {record.action}
                    </p>
                  </div>
                  <p className="text-xs text-text-secondary">{formatDateTime(record.createdAt)}</p>
                </div>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState title="No recent activity" message="The backend did not return recent activity records." />
              </div>
            )}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}
