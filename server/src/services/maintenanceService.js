import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { createActivityLog } from './activityLogService.js';
import { serializeData } from '../utils/serialization.js';

function buildMaintenanceWhere(filters = {}) {
  const where = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.vehicleId) {
    where.vehicleId = filters.vehicleId;
  }

  if (filters.search) {
    where.OR = [
      { type: { contains: filters.search } },
      { description: { contains: filters.search } },
      { vehicle: { registrationNumber: { contains: filters.search } } }
    ];
  }

  if (filters.startDateFrom || filters.startDateTo) {
    where.startDate = {};

    if (filters.startDateFrom) {
      where.startDate.gte = new Date(filters.startDateFrom);
    }

    if (filters.startDateTo) {
      where.startDate.lte = new Date(filters.startDateTo);
    }
  }

  return where;
}

async function ensureMaintenanceExists(id, tx = prisma) {
  const record = await tx.maintenanceLog.findUnique({
    where: { id },
    include: {
      vehicle: true,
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

  if (!record) {
    throw new AppError('Maintenance record not found.', 404);
  }

  return record;
}

export async function listMaintenance(filters = {}) {
  const records = await prisma.maintenanceLog.findMany({
    where: buildMaintenanceWhere(filters),
    include: {
      vehicle: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return serializeData(records);
}

export async function getMaintenanceById(id) {
  return serializeData(await ensureMaintenanceExists(id));
}

export async function createMaintenance(payload, user) {
  const result = await prisma.$transaction(async (tx) => {
    const vehicle = await tx.vehicle.findUnique({
      where: { id: payload.vehicleId }
    });

    if (!vehicle) {
      throw new AppError('Selected vehicle does not exist.', 404, [{ field: 'vehicleId', message: 'Vehicle not found.' }]);
    }

    if (vehicle.status === 'ON_TRIP') {
      throw new AppError('Vehicle is currently on a trip and cannot enter maintenance.', 409);
    }

    if (vehicle.status === 'RETIRED') {
      throw new AppError('Retired vehicles cannot enter maintenance.', 409);
    }

    const existingActiveRecord = await tx.maintenanceLog.findFirst({
      where: {
        vehicleId: payload.vehicleId,
        status: 'ACTIVE'
      }
    });

    if (existingActiveRecord) {
      throw new AppError('Vehicle already has active maintenance.', 409);
    }

    const record = await tx.maintenanceLog.create({
      data: {
        vehicleId: payload.vehicleId,
        type: payload.type,
        description: payload.description,
        cost: payload.cost ?? 0,
        status: 'ACTIVE',
        startDate: payload.startDate ? new Date(payload.startDate) : new Date(),
        createdById: user.id
      },
      include: {
        vehicle: true,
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

    await tx.vehicle.update({
      where: { id: payload.vehicleId },
      data: { status: 'IN_SHOP' }
    });

    await createActivityLog({
      userId: user.id,
      action: 'MAINTENANCE_CREATED',
      entityType: 'MAINTENANCE',
      entityId: String(record.id),
      description: `Maintenance ${record.type} created for vehicle ${vehicle.registrationNumber}.`,
      metadata: {
        maintenanceId: record.id,
        vehicleId: vehicle.id
      }
    }, tx);

    return record;
  });

  return serializeData(result);
}

export async function completeMaintenance(id, user) {
  const result = await prisma.$transaction(async (tx) => {
    const record = await ensureMaintenanceExists(id, tx);

    if (record.status !== 'ACTIVE') {
      throw new AppError('Only active maintenance records can be completed.', 409);
    }

    const completedRecord = await tx.maintenanceLog.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completionDate: new Date()
      },
      include: {
        vehicle: true,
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

    if (record.vehicle.status !== 'RETIRED') {
      await tx.vehicle.update({
        where: { id: record.vehicleId },
        data: { status: 'AVAILABLE' }
      });
    }

    await createActivityLog({
      userId: user.id,
      action: 'MAINTENANCE_COMPLETED',
      entityType: 'MAINTENANCE',
      entityId: String(id),
      description: `Maintenance ${record.type} completed for vehicle ${record.vehicle.registrationNumber}.`,
      metadata: {
        maintenanceId: id,
        vehicleId: record.vehicleId
      }
    }, tx);

    return completedRecord;
  });

  return serializeData(result);
}

export async function cancelMaintenance(id, user) {
  const result = await prisma.$transaction(async (tx) => {
    const record = await ensureMaintenanceExists(id, tx);

    if (record.status !== 'ACTIVE') {
      throw new AppError('Only active maintenance records can be cancelled.', 409);
    }

    const cancelledRecord = await tx.maintenanceLog.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        completionDate: new Date()
      },
      include: {
        vehicle: true,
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

    if (record.vehicle.status !== 'RETIRED') {
      await tx.vehicle.update({
        where: { id: record.vehicleId },
        data: { status: 'AVAILABLE' }
      });
    }

    await createActivityLog({
      userId: user.id,
      action: 'MAINTENANCE_CANCELLED',
      entityType: 'MAINTENANCE',
      entityId: String(id),
      description: `Maintenance ${record.type} cancelled for vehicle ${record.vehicle.registrationNumber}.`,
      metadata: {
        maintenanceId: id,
        vehicleId: record.vehicleId
      }
    }, tx);

    return cancelledRecord;
  });

  return serializeData(result);
}
