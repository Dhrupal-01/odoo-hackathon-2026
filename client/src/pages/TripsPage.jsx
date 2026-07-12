import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import FormField from '../components/common/FormField';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SelectInput from '../components/common/SelectInput';
import StatusBadge from '../components/common/StatusBadge';
import SurfaceCard from '../components/common/SurfaceCard';
import TextInput from '../components/common/TextInput';
import { hasPermission } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';
import { getTrips } from '../services/tripService';
import { formatDateTime, formatDistanceKm, formatWeightKg } from '../utils/formatters';

export default function TripsPage() {
  const auth = useAuth();
  const canManageTrips = hasPermission(auth.user, 'trips.manage');
  const [filters, setFilters] = useState({
    search: '',
    status: ''
  });
  const [state, setState] = useState({
    loading: true,
    error: null,
    trips: []
  });

  const loadTrips = useCallback(async (nextFilters = filters) => {
    setState(current => ({
      ...current,
      loading: true,
      error: null
    }));

    try {
      const response = await getTrips(nextFilters);
      setState({
        loading: false,
        error: null,
        trips: response.data.trips || []
      });
    } catch (error) {
      setState({
        loading: false,
        error,
        trips: []
      });
    }
  }, [filters]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadTrips(filters);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [filters, loadTrips]);

  function updateFilter(field, value) {
    setFilters(current => ({
      ...current,
      [field]: value
    }));
  }

  function resetFilters() {
    const nextFilters = {
      search: '',
      status: ''
    };
    setFilters(nextFilters);
    loadTrips(nextFilters);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Trip operations"
        title="Trips"
        description="Manage draft and active trips, monitor lifecycle state, and navigate into readiness and dispatch details."
        actions={(
          <>
            <Button variant="secondary" onClick={resetFilters}>Reset filters</Button>
            {canManageTrips ? (
              <Link to="/trips/new">
                <Button>Create trip</Button>
              </Link>
            ) : null}
          </>
        )}
      />

      <SurfaceCard className="p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <FormField id="trip-search" label="Search">
            <TextInput id="trip-search" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder="Trip number, source, or destination" />
          </FormField>
          <FormField id="trip-status" label="Status">
            <SelectInput id="trip-status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              <option value="DRAFT">DRAFT</option>
              <option value="DISPATCHED">DISPATCHED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </SelectInput>
          </FormField>
          <div className="flex items-end">
            <Button onClick={() => loadTrips(filters)}>Apply filters</Button>
          </div>
        </div>
      </SurfaceCard>

      {state.loading ? <LoadingState message="Loading trips..." /> : null}
      {state.error ? (
        <ErrorState title="Trips unavailable" message={state.error.message} onRetry={() => loadTrips(filters)} />
      ) : null}

      {!state.loading && !state.error ? (
        <SurfaceCard className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold text-text-primary">Trip queue</h2>
          </div>
          {state.trips.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-stone-50">
                  <tr>
                    {['Trip', 'Route', 'Vehicle / Driver', 'Cargo', 'Status', 'Created', 'Actions'].map((heading) => (
                      <th key={heading} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface">
                  {state.trips.map((trip) => (
                    <tr key={trip.id}>
                      <td className="px-5 py-4 text-sm text-text-primary">
                        <p className="font-semibold">{trip.tripNumber}</p>
                        <p className="text-text-secondary">Created by {trip.createdBy?.name || 'Unknown user'}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-text-primary">
                        <p className="font-medium">{trip.source}</p>
                        <p className="text-text-secondary">{trip.destination} · {formatDistanceKm(trip.plannedDistance)}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-text-primary">
                        <p>{trip.vehicle?.registrationNumber || 'No vehicle'}</p>
                        <p className="text-text-secondary">{trip.driver?.name || 'No driver'}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-text-primary">{formatWeightKg(trip.cargoWeight)}</td>
                      <td className="px-5 py-4"><StatusBadge status={trip.status} /></td>
                      <td className="px-5 py-4 text-sm text-text-primary">{formatDateTime(trip.createdAt)}</td>
                      <td className="px-5 py-4">
                        <Link to={`/trips/${trip.id}`} className="inline-flex min-h-[36px] items-center rounded-[10px] border border-border px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-stone-50 focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2">
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <EmptyState title="No trips found" message="Create a draft trip or widen the filter set to populate the operational queue." />
            </div>
          )}
        </SurfaceCard>
      ) : null}
    </div>
  );
}
