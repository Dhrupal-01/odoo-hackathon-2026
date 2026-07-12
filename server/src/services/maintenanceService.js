import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { createActivityLog } from './activityLogService.js';
import { serializeData } from '../utils/serialization.js';

export async function listMaintenanceLogs(filters = {}) {
  const where = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.vehicleId) {
    where.vehicleId = Number(filters.vehicleId);
  }

  if (filters.search) {
    where.OR = [
      { type: { contains: filters.search } },
      { description: { contains: filters.search } },
      { vehicle: { name: { contains: filters.search } } },
      { vehicle: { registrationNumber: { contains: filters.search } } }
    ];
  }

  const logs = await prisma.maintenanceLog.findMany({
    where,
    include: {
      vehicle: true,
      createdBy: {
        select: { id: true, name: true, email: true, role: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return serializeData(logs);
}

export async function createMaintenanceLog(payload, user) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: payload.vehicleId }
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404, [
      { field: 'vehicleId', message: 'Vehicle does not exist.' }
    ]);
  }

  if (vehicle.status === 'RETIRED') {
    throw new AppError('Cannot create maintenance for a retired vehicle.', 409);
  }

  const result = await prisma.$transaction(async (tx) => {
    const log = await tx.maintenanceLog.create({
      data: {
        type: payload.type,
        description: payload.description || null,
        cost: payload.cost || 0,
        status: 'ACTIVE',
        startDate: payload.startDate ? new Date(payload.startDate) : new Date(),
        vehicleId: payload.vehicleId,
        createdById: user.id
      },
      include: {
        vehicle: true,
        createdBy: {
          select: { id: true, name: true, email: true, role: true }
        }
      }
    });

    // Auto-transition: vehicle → IN_SHOP
    await tx.vehicle.update({
      where: { id: payload.vehicleId },
      data: { status: 'IN_SHOP' }
    });

    await createActivityLog({
      userId: user.id,
      action: 'MAINTENANCE_CREATED',
      entityType: 'MAINTENANCE',
      entityId: String(log.id),
      description: `Maintenance "${payload.type}" created for vehicle ${vehicle.registrationNumber}. Vehicle status → In Shop.`,
      metadata: { vehicleId: vehicle.id, type: payload.type }
    }, tx);

    return log;
  });

  return serializeData(result);
}

export async function completeMaintenanceLog(id, user) {
  const log = await prisma.maintenanceLog.findUnique({
    where: { id },
    include: { vehicle: true }
  });

  if (!log) {
    throw new AppError('Maintenance record not found.', 404);
  }

  if (log.status !== 'ACTIVE') {
    throw new AppError('Only active maintenance records can be completed.', 409);
  }

  const result = await prisma.$transaction(async (tx) => {
    const completedLog = await tx.maintenanceLog.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completionDate: new Date()
      },
      include: {
        vehicle: true,
        createdBy: {
          select: { id: true, name: true, email: true, role: true }
        }
      }
    });

    // Auto-transition: vehicle → AVAILABLE (unless RETIRED)
    if (log.vehicle.status !== 'RETIRED') {
      // Check if there are other active maintenance logs for this vehicle
      const otherActive = await tx.maintenanceLog.findFirst({
        where: {
          vehicleId: log.vehicleId,
          status: 'ACTIVE',
          id: { not: id }
        }
      });

      if (!otherActive) {
        await tx.vehicle.update({
          where: { id: log.vehicleId },
          data: { status: 'AVAILABLE' }
        });
      }
    }

    await createActivityLog({
      userId: user.id,
      action: 'MAINTENANCE_COMPLETED',
      entityType: 'MAINTENANCE',
      entityId: String(id),
      description: `Maintenance "${log.type}" completed for vehicle ${log.vehicle.registrationNumber}. Vehicle status → Available.`,
      metadata: { vehicleId: log.vehicleId, type: log.type }
    }, tx);

    return completedLog;
  });

  return serializeData(result);
}
