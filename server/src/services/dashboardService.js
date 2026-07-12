import prisma from '../db/prisma.js';
import { serializeData } from '../utils/serialization.js';

function buildVehicleFilter(filters = {}) {
  const where = {};

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.region) {
    where.region = filters.region;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  return where;
}

function buildVehicleRelationFilter(filters = {}) {
  const vehicleWhere = buildVehicleFilter(filters);
  return Object.keys(vehicleWhere).length > 0 ? { is: vehicleWhere } : undefined;
}

export async function getDashboardSummary(filters = {}) {
  const now = new Date();
  const inThirtyDays = new Date(now);
  inThirtyDays.setDate(inThirtyDays.getDate() + 30);

  const vehicleFilter = buildVehicleFilter(filters);
  const activeVehicleFilter = {
    ...vehicleFilter,
    status: filters.status ?? { not: 'RETIRED' }
  };

  const tripRelationVehicleFilter = buildVehicleRelationFilter(filters);
  const vehicleScopedWhere = buildVehicleRelationFilter({ type: filters.type, region: filters.region });

  const [activeVehicles, availableVehicles, vehiclesInMaintenance, activeTrips, pendingTrips, driversOnDuty, totalOperationalCostRaw, expiredLicences, expiringLicences] = await Promise.all([
    prisma.vehicle.count({ where: activeVehicleFilter }),
    prisma.vehicle.count({ where: { ...buildVehicleFilter({ type: filters.type, region: filters.region }), status: 'AVAILABLE' } }),
    prisma.vehicle.count({ where: { ...buildVehicleFilter({ type: filters.type, region: filters.region }), status: 'IN_SHOP' } }),
    prisma.trip.count({ where: { status: 'DISPATCHED', ...(tripRelationVehicleFilter ? { vehicle: tripRelationVehicleFilter } : {}) } }),
    prisma.trip.count({ where: { status: 'DRAFT', ...(tripRelationVehicleFilter ? { vehicle: tripRelationVehicleFilter } : {}) } }),
    prisma.driver.count({ where: { status: 'ON_TRIP', ...(filters.region ? { region: filters.region } : {}) } }),
    prisma.$transaction([
      prisma.fuelLog.aggregate({ _sum: { cost: true }, where: vehicleScopedWhere ? { vehicle: vehicleScopedWhere } : {} }),
      prisma.maintenanceLog.aggregate({ _sum: { cost: true }, where: vehicleScopedWhere ? { vehicle: vehicleScopedWhere } : {} }),
      prisma.expense.aggregate({ _sum: { amount: true }, where: vehicleScopedWhere ? { vehicle: vehicleScopedWhere } : {} })
    ]),
    prisma.driver.count({ where: { licenseExpiryDate: { lt: now }, ...(filters.region ? { region: filters.region } : {}) } }),
    prisma.driver.count({ where: { licenseExpiryDate: { gte: now, lte: inThirtyDays }, ...(filters.region ? { region: filters.region } : {}) } })
  ]);

  const [fuelCost, maintenanceCost, expenseCost] = totalOperationalCostRaw;
  const totalOperationalCost =
    Number(fuelCost._sum.cost?.toString() ?? 0) +
    Number(maintenanceCost._sum.cost?.toString() ?? 0) +
    Number(expenseCost._sum.amount?.toString() ?? 0);

  const fleetUtilizationPercentage =
    activeVehicles === 0 ? 0 : Number(((driversOnDuty / activeVehicles) * 100).toFixed(2));

  return serializeData({
    activeVehicles,
    availableVehicles,
    vehiclesInMaintenance,
    activeTrips,
    pendingTrips,
    driversOnDuty,
    fleetUtilizationPercentage,
    totalOperationalCost,
    expiredOrExpiringLicenceCount: expiredLicences + expiringLicences
  });
}

export async function getDashboardAlerts(filters = {}) {
  const now = new Date();
  const inThirtyDays = new Date(now);
  inThirtyDays.setDate(inThirtyDays.getDate() + 30);

  const regionFilter = filters.region ? { region: filters.region } : {};
  const vehicleWhere = buildVehicleRelationFilter({ type: filters.type, region: filters.region, status: filters.status });

  const [expiredLicences, expiringLicences, activeMaintenance] = await Promise.all([
    prisma.driver.findMany({
      where: { licenseExpiryDate: { lt: now }, ...regionFilter },
      orderBy: { licenseExpiryDate: 'asc' }
    }),
    prisma.driver.findMany({
      where: { licenseExpiryDate: { gte: now, lte: inThirtyDays }, ...regionFilter },
      orderBy: { licenseExpiryDate: 'asc' }
    }),
    prisma.maintenanceLog.findMany({
      where: { status: 'ACTIVE', ...(vehicleWhere ? { vehicle: vehicleWhere } : {}) },
      include: { vehicle: true },
      orderBy: { startDate: 'desc' }
    })
  ]);

  return serializeData({
    expiredLicences,
    expiringLicences,
    activeMaintenance
  });
}

export async function getRecentActivity() {
  const records = await prisma.activityLog.findMany({
    take: 20,
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });

  return serializeData(records);
}
