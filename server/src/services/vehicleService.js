import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { serializeData } from '../utils/serialization.js';

function buildVehicleWhere(filters = {}) {
  const where = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.region) {
    where.region = filters.region;
  }

  if (filters.search) {
    where.OR = [
      { registrationNumber: { contains: filters.search } },
      { name: { contains: filters.search } }
    ];
  }

  return where;
}

async function ensureRegistrationIsUnique(registrationNumber, excludedId) {
  if (!registrationNumber) {
    return;
  }

  const existingVehicle = await prisma.vehicle.findUnique({
    where: { registrationNumber }
  });

  if (existingVehicle && existingVehicle.id !== excludedId) {
    throw new AppError('Registration number already exists.', 409, [
      { field: 'registrationNumber', message: 'Registration number must be unique.' }
    ]);
  }
}

export async function listVehicles(filters = {}) {
  const vehicles = await prisma.vehicle.findMany({
    where: buildVehicleWhere(filters),
    orderBy: { createdAt: 'desc' }
  });

  return serializeData(vehicles);
}

export async function listDispatchEligibleVehicles() {
  const vehicles = await prisma.vehicle.findMany({
    where: { status: 'AVAILABLE' },
    orderBy: { registrationNumber: 'asc' }
  });

  return serializeData(vehicles);
}

export async function getVehicleById(id) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      maintenanceLogs: true,
      fuelLogs: true,
      expenses: true,
      trips: {
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    }
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  return serializeData(vehicle);
}

export async function createVehicle(payload) {
  await ensureRegistrationIsUnique(payload.registrationNumber);

  const vehicle = await prisma.vehicle.create({
    data: payload
  });

  return serializeData(vehicle);
}

export async function updateVehicle(id, payload) {
  await getVehicleById(id);
  await ensureRegistrationIsUnique(payload.registrationNumber, id);

  const vehicle = await prisma.vehicle.update({
    where: { id },
    data: payload
  });

  return serializeData(vehicle);
}

export async function deleteVehicle(id) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      trips: { select: { id: true } },
      maintenanceLogs: { select: { id: true } },
      fuelLogs: { select: { id: true } },
      expenses: { select: { id: true } }
    }
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  const hasHistory = vehicle.trips.length || vehicle.maintenanceLogs.length || vehicle.fuelLogs.length || vehicle.expenses.length;
  if (hasHistory || vehicle.status !== 'RETIRED') {
    const retiredVehicle = await prisma.vehicle.update({
      where: { id },
      data: { status: 'RETIRED' }
    });

    return serializeData(retiredVehicle);
  }

  const deletedVehicle = await prisma.vehicle.delete({ where: { id } });
  return serializeData(deletedVehicle);
}

export async function getVehicleCostSummary(id) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id } });
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  const [fuelAgg, maintenanceAgg, maintenanceExpenseAgg, otherExpenseAgg, revenueAgg] = await prisma.$transaction([
    prisma.fuelLog.aggregate({ where: { vehicleId: id }, _sum: { cost: true } }),
    prisma.maintenanceLog.aggregate({ where: { vehicleId: id }, _sum: { cost: true } }),
    prisma.expense.aggregate({ where: { vehicleId: id, type: 'MAINTENANCE' }, _sum: { amount: true } }),
    prisma.expense.aggregate({ where: { vehicleId: id, type: { not: 'MAINTENANCE' } }, _sum: { amount: true } }),
    prisma.trip.aggregate({ where: { vehicleId: id, status: 'COMPLETED' }, _sum: { revenue: true } })
  ]);

  const totalFuelCost = Number(fuelAgg._sum.cost?.toString() ?? 0);
  const totalMaintenanceCost =
    Number(maintenanceAgg._sum.cost?.toString() ?? 0) +
    Number(maintenanceExpenseAgg._sum.amount?.toString() ?? 0);
  const totalOtherExpenses = Number(otherExpenseAgg._sum.amount?.toString() ?? 0);
  const totalCompletedTripRevenue = Number(revenueAgg._sum.revenue?.toString() ?? 0);
  const totalOperationalCost = totalFuelCost + totalMaintenanceCost + totalOtherExpenses;
  const acquisitionCost = Number(vehicle.acquisitionCost.toString());
  const roi =
    acquisitionCost === 0
      ? null
      : Number(
          (
            (totalCompletedTripRevenue - totalFuelCost - totalMaintenanceCost - totalOtherExpenses) /
            acquisitionCost
          ).toFixed(4)
        );

  return serializeData({
    totalFuelCost,
    totalMaintenanceCost,
    totalOtherExpenses,
    totalOperationalCost,
    totalCompletedTripRevenue,
    roi
  });
}
