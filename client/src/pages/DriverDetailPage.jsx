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
import { getDriver } from '../services/driverService';
import { formatDate, formatDistanceKm } from '../utils/formatters';
import { getLicenceStatus } from '../utils/driverStatus';

export default function DriverDetailPage() {
  const { id } = useParams();
  const [state, setState] = useState({
    loading: true,
    error: null,
    driver: null
  });

  const loadDriver = useCallback(async () => {
      setState({
        loading: true,
        error: null,
        driver: null
      });

      try {
        const response = await getDriver(id);
        setState({
          loading: false,
          error: null,
          driver: response.data.driver
        });
      } catch (error) {
        setState({
          loading: false,
          error,
          driver: null
        });
      }
  }, [id]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadDriver();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadDriver]);

  if (state.loading) {
    return <LoadingState message="Loading driver details..." />;
  }

  if (state.error) {
    return <ErrorState title="Driver unavailable" message={state.error.message} />;
  }

  const { driver } = state;
  const licenceStatus = getLicenceStatus(driver.licenseExpiryDate);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Driver profile"
        title={driver.name}
        description={`${driver.licenseNumber} · ${driver.licenseCategory || 'Unspecified category'}`}
        actions={<Link to="/drivers"><Button variant="secondary">Back to drivers</Button></Link>}
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SurfaceCard className="p-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-text-secondary">Status</p>
              <div className="mt-2"><StatusBadge status={driver.status} /></div>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Safety score</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{driver.safetyScore}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Licence expiry</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{formatDate(driver.licenseExpiryDate)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Contact number</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">{driver.contactNumber || 'Not provided'}</p>
            </div>
          </div>

          <div className="mt-6">
            {licenceStatus.tone === 'error' ? (
              <InlineMessage tone="error">{licenceStatus.label}. Expired drivers must not be treated as dispatch-eligible.</InlineMessage>
            ) : licenceStatus.tone === 'warning' ? (
              <InlineMessage tone="warning">{licenceStatus.label}. Review this driver before dispatch planning.</InlineMessage>
            ) : (
              <InlineMessage tone="success">{licenceStatus.label}. Licence is currently valid.</InlineMessage>
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <h2 className="text-lg font-semibold text-text-primary">Profile notes</h2>
          <dl className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <dt className="text-sm text-text-secondary">Region</dt>
              <dd className="text-sm font-semibold text-text-primary">{driver.region || 'Unassigned'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-sm text-text-secondary">Licence category</dt>
              <dd className="text-sm font-semibold text-text-primary">{driver.licenseCategory || 'Not provided'}</dd>
            </div>
          </dl>
        </SurfaceCard>
      </div>

      <SurfaceCard className="overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold text-text-primary">Recent trips</h2>
        </div>
        {driver.trips?.length ? (
          <div className="divide-y divide-border">
            {driver.trips.map((trip) => (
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
            <EmptyState title="No trip history" message="No trips were returned for this driver." />
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
