import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { createActivityLog } from './activityLogService.js';
import { serializeData } from '../utils/serialization.js';

function buildExpenseWhere(filters = {}) {
  const where = {};

  if (filters.vehicleId) {
    where.vehicleId = filters.vehicleId;
  }

  if (filters.tripId) {
    where.tripId = filters.tripId;
  }

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.dateFrom || filters.dateTo) {
    where.date = {};

    if (filters.dateFrom) {
      where.date.gte = new Date(filters.dateFrom);
    }

    if (filters.dateTo) {
      where.date.lte = new Date(filters.dateTo);
    }
  }

  return where;
}

export async function listExpenses(filters = {}) {
  const records = await prisma.expense.findMany({
    where: buildExpenseWhere(filters),
    include: {
      vehicle: true,
      trip: {
        select: {
          id: true,
          tripNumber: true,
          vehicleId: true
        }
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    },
    orderBy: { date: 'desc' }
  });

  return serializeData(records);
}

export async function createExpense(payload, user) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: payload.vehicleId }
  });

  if (!vehicle) {
    throw new AppError('Selected vehicle does not exist.', 404, [{ field: 'vehicleId', message: 'Vehicle not found.' }]);
  }

  let trip = null;
  if (payload.tripId) {
    trip = await prisma.trip.findUnique({
      where: { id: payload.tripId }
    });

    if (!trip) {
      throw new AppError('Selected trip does not exist.', 404, [{ field: 'tripId', message: 'Trip not found.' }]);
    }

    if (trip.vehicleId !== payload.vehicleId) {
      throw new AppError('Selected trip does not belong to the selected vehicle.', 400, [{ field: 'tripId', message: 'Trip and vehicle must match.' }]);
    }
  }

  const record = await prisma.expense.create({
    data: {
      vehicleId: payload.vehicleId,
      tripId: payload.tripId,
      type: payload.type,
      amount: payload.amount,
      description: payload.description,
      date: new Date(payload.date),
      createdById: user.id
    },
    include: {
      vehicle: true,
      trip: {
        select: {
          id: true,
          tripNumber: true,
          vehicleId: true
        }
      },
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    }
  });

  await createActivityLog({
    userId: user.id,
    action: 'EXPENSE_CREATED',
    entityType: 'EXPENSE',
    entityId: String(record.id),
    description: `Expense ${record.type} created for vehicle ${vehicle.registrationNumber}.`,
    metadata: {
      expenseId: record.id,
      vehicleId: vehicle.id,
      tripId: trip?.id ?? null
    }
  });

  return serializeData(record);
}
