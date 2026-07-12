import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { createActivityLog } from './activityLogService.js';
import { serializeData } from '../utils/serialization.js';

// ── Fuel Logs ──────────────────────────────────────────────────

export async function listFuelLogs(filters = {}) {
  const where = {};

  if (filters.vehicleId) {
    where.vehicleId = Number(filters.vehicleId);
  }

  if (filters.tripId) {
    where.tripId = Number(filters.tripId);
  }

  const logs = await prisma.fuelLog.findMany({
    where,
    include: {
      vehicle: true,
      trip: true,
      createdBy: {
        select: { id: true, name: true, email: true, role: true }
      }
    },
    orderBy: { date: 'desc' }
  });

  return serializeData(logs);
}

export async function createFuelLog(payload, user) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: payload.vehicleId } });
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  let resolvedTripId = payload.tripId || null;

  if (payload.tripId) {
    const trip = await prisma.trip.findUnique({ where: { id: payload.tripId } });
    if (!trip) {
      throw new AppError('Trip not found.', 404);
    }
  } else {
    const activeTrip = await prisma.trip.findFirst({
      where: { vehicleId: payload.vehicleId, status: 'DISPATCHED' }
    });
    if (activeTrip) {
      resolvedTripId = activeTrip.id;
    }
  }

  const log = await prisma.fuelLog.create({
    data: {
      liters: payload.liters,
      cost: payload.cost,
      odometerReading: payload.odometerReading || null,
      date: payload.date ? new Date(payload.date) : new Date(),
      vehicleId: payload.vehicleId,
      tripId: resolvedTripId,
      createdById: user.id
    },
    include: {
      vehicle: true,
      trip: true,
      createdBy: {
        select: { id: true, name: true, email: true, role: true }
      }
    }
  });

  await createActivityLog({
    userId: user.id,
    action: 'FUEL_LOG_CREATED',
    entityType: 'FUEL_LOG',
    entityId: String(log.id),
    description: `Fuel log: ${payload.liters}L for vehicle ${vehicle.registrationNumber}.`,
    metadata: { vehicleId: vehicle.id, liters: payload.liters, cost: payload.cost }
  });

  return serializeData(log);
}

// ── Expenses ───────────────────────────────────────────────────

export async function listExpenses(filters = {}) {
  const where = {};

  if (filters.vehicleId) {
    where.vehicleId = Number(filters.vehicleId);
  }

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.tripId) {
    where.tripId = Number(filters.tripId);
  }

  const expenses = await prisma.expense.findMany({
    where,
    include: {
      vehicle: true,
      trip: true,
      createdBy: {
        select: { id: true, name: true, email: true, role: true }
      }
    },
    orderBy: { date: 'desc' }
  });

  return serializeData(expenses);
}

export async function createExpense(payload, user) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: payload.vehicleId } });
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  let resolvedTripId = payload.tripId || null;

  if (payload.tripId) {
    const trip = await prisma.trip.findUnique({ where: { id: payload.tripId } });
    if (!trip) {
      throw new AppError('Trip not found.', 404);
    }
  } else {
    const activeTrip = await prisma.trip.findFirst({
      where: { vehicleId: payload.vehicleId, status: 'DISPATCHED' }
    });
    if (activeTrip) {
      resolvedTripId = activeTrip.id;
    }
  }

  const expense = await prisma.expense.create({
    data: {
      type: payload.type,
      amount: payload.amount,
      description: payload.description || null,
      date: payload.date ? new Date(payload.date) : new Date(),
      vehicleId: payload.vehicleId,
      tripId: resolvedTripId,
      createdById: user.id
    },
    include: {
      vehicle: true,
      trip: true,
      createdBy: {
        select: { id: true, name: true, email: true, role: true }
      }
    }
  });

  await createActivityLog({
    userId: user.id,
    action: 'EXPENSE_CREATED',
    entityType: 'EXPENSE',
    entityId: String(expense.id),
    description: `${payload.type} expense of ${payload.amount} for vehicle ${vehicle.registrationNumber}.`,
    metadata: { vehicleId: vehicle.id, type: payload.type, amount: payload.amount }
  });

  return serializeData(expense);
}
