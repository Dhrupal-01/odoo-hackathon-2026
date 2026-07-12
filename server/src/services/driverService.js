import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { serializeData } from '../utils/serialization.js';

function buildDriverWhere(filters = {}) {
  const where = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.region) {
    where.region = filters.region;
  }

  if (filters.licenseCategory) {
    where.licenseCategory = filters.licenseCategory;
  }

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search } },
      { licenseNumber: { contains: filters.search } }
    ];
  }

  return where;
}

async function ensureLicenseIsUnique(licenseNumber, excludedId) {
  if (!licenseNumber) {
    return;
  }

  const existingDriver = await prisma.driver.findUnique({
    where: { licenseNumber }
  });

  if (existingDriver && existingDriver.id !== excludedId) {
    throw new AppError('Licence number already exists.', 409, [
      { field: 'licenseNumber', message: 'Licence number must be unique.' }
    ]);
  }
}

export async function listDrivers(filters = {}) {
  const drivers = await prisma.driver.findMany({
    where: buildDriverWhere(filters),
    orderBy: { createdAt: 'desc' }
  });

  return serializeData(drivers);
}

export async function listDispatchEligibleDrivers() {
  const now = new Date();
  const drivers = await prisma.driver.findMany({
    where: {
      status: 'AVAILABLE',
      licenseExpiryDate: { gte: now },
      trips: {
        none: {
          status: 'DISPATCHED'
        }
      }
    },
    orderBy: { name: 'asc' }
  });

  return serializeData(drivers);
}

export async function getDriverById(id) {
  const driver = await prisma.driver.findUnique({
    where: { id },
    include: {
      trips: {
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    }
  });

  if (!driver) {
    throw new AppError('Driver not found.', 404);
  }

  return serializeData(driver);
}

export async function createDriver(payload) {
  await ensureLicenseIsUnique(payload.licenseNumber);

  const driver = await prisma.driver.create({
    data: {
      safetyScore: 100,
      status: 'AVAILABLE',
      ...payload
    }
  });

  return serializeData(driver);
}

export async function updateDriver(id, payload) {
  await getDriverById(id);
  await ensureLicenseIsUnique(payload.licenseNumber, id);

  const driver = await prisma.driver.update({
    where: { id },
    data: payload
  });

  return serializeData(driver);
}

export async function deleteDriver(id) {
  const driver = await prisma.driver.findUnique({
    where: { id },
    include: {
      trips: { select: { id: true } }
    }
  });

  if (!driver) {
    throw new AppError('Driver not found.', 404);
  }

  if (driver.trips.length > 0) {
    const archivedDriver = await prisma.driver.update({
      where: { id },
      data: { status: 'OFF_DUTY' }
    });

    return serializeData(archivedDriver);
  }

  const deletedDriver = await prisma.driver.delete({ where: { id } });
  return serializeData(deletedDriver);
}
