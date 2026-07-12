import KPICard from './KPICard';
import {
  Truck,
  CheckCircle2,
  Wrench,
  Users,
  Navigation,
  Clock,
  Percent
} from 'lucide-react';

export default function KPIGrid({ stats, loading }) {
  const cardsConfig = [
    {
      key: 'totalVehicles',
      icon: Truck,
      format: (val) => val
    },
    {
      key: 'availableVehicles',
      icon: CheckCircle2,
      format: (val) => val
    },
    {
      key: 'vehiclesInMaintenance',
      icon: Wrench,
      format: (val) => val
    },
    {
      key: 'driversOnDuty',
      icon: Users,
      format: (val) => val
    },
    {
      key: 'activeTrips',
      icon: Navigation,
      format: (val) => val
    },
    {
      key: 'pendingTrips',
      icon: Clock,
      format: (val) => val
    },
    {
      key: 'fleetUtilization',
      icon: Percent,
      format: (val) => `${val}%`
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-4">
      {cardsConfig.map((cfg) => {
        const item = stats?.[cfg.key];
        return (
          <KPICard
            key={cfg.key}
            title={item?.title || ''}
            value={item ? cfg.format(item.value) : ''}
            trend={item?.trend || 0}
            trendDirection={item?.trendDirection || 'neutral'}
            icon={cfg.icon}
            loading={loading}
          />
        );
      })}
    </div>
  );
}
