import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { serializeData } from '../utils/serialization.js';

function safeDivide(numerator, denominator) {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return null;
  }

  return numerator / denominator;
}

function toNumber(value) {
  return Number(value?.toString?.() ?? value ?? 0);
}

function calculateVehicleFinancials({ tripRecords, fuelLogs, expenseRecords, maintenanceRecords, acquisitionCost }) {
  const totalDistance = tripRecords.reduce((sum, trip) => sum + toNumber(trip.actualDistance ?? trip.plannedDistance), 0);
  const totalFuelConsumed = fuelLogs.reduce((sum, record) => sum + toNumber(record.liters), 0);
  const fuelCost = fuelLogs.reduce((sum, record) => sum + toNumber(record.cost), 0);
  const maintenanceCost = maintenanceRecords.reduce((sum, record) => sum + toNumber(record.cost), 0)
    + expenseRecords
      .filter(record => record.type === 'MAINTENANCE')
      .reduce((sum, record) => sum + toNumber(record.amount), 0);
  const otherExpenseCost = expenseRecords
    .filter(record => record.type !== 'MAINTENANCE')
    .reduce((sum, record) => sum + toNumber(record.amount), 0);
  const totalOperationalCost = fuelCost + maintenanceCost + otherExpenseCost;
  const totalCompletedTripRevenue = tripRecords.reduce((sum, trip) => sum + toNumber(trip.revenue), 0);
  const fuelEfficiency = safeDivide(totalDistance, totalFuelConsumed);
  const roi = safeDivide(
    totalCompletedTripRevenue - fuelCost - maintenanceCost - otherExpenseCost,
    toNumber(acquisitionCost)
  );

  return {
    totalDistance,
    totalFuelConsumed,
    fuelEfficiency,
    fuelCost,
    maintenanceCost,
    otherExpenseCost,
    totalOperationalCost,
    totalCompletedTripRevenue,
    roi
  };
}

export async function getFleetReport() {
  const [vehicles, trips, fuelLogs, expenses, maintenanceLogs] = await Promise.all([
    prisma.vehicle.findMany(),
    prisma.trip.findMany({
      where: { status: 'COMPLETED' }
    }),
    prisma.fuelLog.findMany(),
    prisma.expense.findMany(),
    prisma.maintenanceLog.findMany()
  ]);

  const nonRetiredVehicles = vehicles.filter(vehicle => vehicle.status !== 'RETIRED');
  const availableVehicles = vehicles.filter(vehicle => vehicle.status === 'AVAILABLE');
  const onTripVehicles = vehicles.filter(vehicle => vehicle.status === 'ON_TRIP');
  const inShopVehicles = vehicles.filter(vehicle => vehicle.status === 'IN_SHOP');

  const vehicleFinancials = calculateVehicleFinancials({
    tripRecords: trips,
    fuelLogs,
    expenseRecords: expenses,
    maintenanceRecords: maintenanceLogs,
    acquisitionCost: nonRetiredVehicles.reduce((sum, vehicle) => sum + toNumber(vehicle.acquisitionCost), 0)
  });

  return serializeData({
    totalNonRetiredVehicles: nonRetiredVehicles.length,
    availableVehicles: availableVehicles.length,
    onTripVehicles: onTripVehicles.length,
    inShopVehicles: inShopVehicles.length,
    fleetUtilization: safeDivide(onTripVehicles.length * 100, nonRetiredVehicles.length) ?? 0,
    ...vehicleFinancials
  });
}

export async function getVehicleReport(vehicleId) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    include: {
      trips: {
        where: { status: 'COMPLETED' },
        orderBy: { completedAt: 'desc' }
      },
      maintenanceLogs: {
        orderBy: { createdAt: 'desc' },
        take: 10
      },
      fuelLogs: {
        orderBy: { date: 'desc' }
      },
      expenses: {
        orderBy: { date: 'desc' }
      }
    }
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  const summary = calculateVehicleFinancials({
    tripRecords: vehicle.trips,
    fuelLogs: vehicle.fuelLogs,
    expenseRecords: vehicle.expenses,
    maintenanceRecords: vehicle.maintenanceLogs,
    acquisitionCost: vehicle.acquisitionCost
  });

  return serializeData({
    vehicle: {
      id: vehicle.id,
      registrationNumber: vehicle.registrationNumber,
      name: vehicle.name,
      status: vehicle.status,
      type: vehicle.type,
      region: vehicle.region
    },
    ...summary,
    recentTrips: vehicle.trips.slice(0, 5),
    recentMaintenance: vehicle.maintenanceLogs.slice(0, 5)
  });
}
