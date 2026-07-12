import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { createActivityLog } from './activityLogService.js';
import { serializeData } from '../utils/serialization.js';

function decimalToNumber(value) {
  return Number(value?.toString?.() ?? value ?? 0);
}

async function generateTripNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = Math.floor(Math.random() * 9000) + 1000;
    const tripNumber = `TRIP-${datePart}-${suffix}`;
    const existingTrip = await prisma.trip.findUnique({ where: { tripNumber } });

    if (!existingTrip) {
      return tripNumber;
    }
  }

  return `TRIP-${Date.now()}`;
}

async function ensureTripExists(id, tx = prisma) {
  const trip = await tx.trip.findUnique({
    where: { id },
    include: {
      vehicle: true,
      driver: true,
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

  if (!trip) {
    throw new AppError('Trip not found.', 404);
  }

  return trip;
}

async function getVehicleActiveMaintenance(vehicleId, tx = prisma) {
  return tx.maintenanceLog.findFirst({
    where: {
      vehicleId,
      status: 'ACTIVE'
    },
    orderBy: { createdAt: 'desc' }
  });
}

async function getVehicleActiveTrip(vehicleId, currentTripId, tx = prisma) {
  return tx.trip.findFirst({
    where: {
      vehicleId,
      status: 'DISPATCHED',
      ...(currentTripId ? { id: { not: currentTripId } } : {})
    }
  });
}

async function getDriverActiveTrip(driverId, currentTripId, tx = prisma) {
  return tx.trip.findFirst({
    where: {
      driverId,
      status: 'DISPATCHED',
      ...(currentTripId ? { id: { not: currentTripId } } : {})
    }
  });
}

function buildCheck(code, passed, message, context = {}) {
  return {
    code,
    passed,
    message,
    ...Object.keys(context).length ? { context } : {}
  };
}

export async function evaluateTripReadiness(id, tx = prisma) {
  const trip = await ensureTripExists(id, tx);
  const checks = [];

  checks.push(
    buildCheck(
      'TRIP_EXISTS',
      Boolean(trip),
      trip ? 'Trip exists.' : 'Trip does not exist.'
    )
  );

  const isDraft = trip.status === 'DRAFT';
  checks.push(buildCheck('TRIP_DRAFT', isDraft, isDraft ? 'Trip is in draft status.' : `Trip status is ${trip.status}.`));

  const vehicle = trip.vehicle;
  checks.push(buildCheck('VEHICLE_EXISTS', Boolean(vehicle), vehicle ? 'Vehicle exists.' : 'Vehicle not found.'));

  const driver = trip.driver;
  checks.push(buildCheck('DRIVER_EXISTS', Boolean(driver), driver ? 'Driver exists.' : 'Driver not found.'));

  if (vehicle) {
    const isVehicleAvailable = vehicle.status === 'AVAILABLE';
    checks.push(buildCheck('VEHICLE_AVAILABLE', isVehicleAvailable, isVehicleAvailable ? 'Vehicle is available.' : `Vehicle status is ${vehicle.status}.`));
    checks.push(buildCheck('VEHICLE_NOT_IN_SHOP', vehicle.status !== 'IN_SHOP', vehicle.status !== 'IN_SHOP' ? 'Vehicle is not under maintenance status.' : 'Vehicle is currently under maintenance.'));
    checks.push(buildCheck('VEHICLE_NOT_RETIRED', vehicle.status !== 'RETIRED', vehicle.status !== 'RETIRED' ? 'Vehicle is active.' : 'Vehicle is retired.'));

    const activeTrip = await getVehicleActiveTrip(vehicle.id, trip.id, tx);
    checks.push(buildCheck('VEHICLE_NO_ACTIVE_TRIP', !activeTrip, activeTrip ? 'Vehicle is already assigned to an active trip.' : 'Vehicle has no active trip.'));

    const activeMaintenance = await getVehicleActiveMaintenance(vehicle.id, tx);
    checks.push(buildCheck('VEHICLE_NO_ACTIVE_MAINTENANCE', !activeMaintenance, activeMaintenance ? 'Vehicle has active maintenance.' : 'Vehicle has no active maintenance.'));

    const cargoWeight = decimalToNumber(trip.cargoWeight);
    const maximumCapacity = decimalToNumber(vehicle.maximumLoadCapacity);
    const withinCapacity = cargoWeight <= maximumCapacity;
    checks.push(buildCheck(
      'CARGO_WITHIN_CAPACITY',
      withinCapacity,
      withinCapacity
        ? 'Cargo is within vehicle capacity.'
        : `Cargo exceeds vehicle capacity by ${Number((cargoWeight - maximumCapacity).toFixed(4))} kg.`,
      {
        cargoWeight,
        maximumCapacity,
        excessWeight: withinCapacity ? 0 : Number((cargoWeight - maximumCapacity).toFixed(4))
      }
    ));
  }

  if (driver) {
    const isDriverAvailable = driver.status === 'AVAILABLE';
    checks.push(buildCheck('DRIVER_AVAILABLE', isDriverAvailable, isDriverAvailable ? 'Driver is available.' : `Driver status is ${driver.status}.`));
    checks.push(buildCheck('DRIVER_NOT_SUSPENDED', driver.status !== 'SUSPENDED', driver.status !== 'SUSPENDED' ? 'Driver is not suspended.' : 'Driver is suspended.'));
    checks.push(buildCheck('DRIVER_NOT_OFF_DUTY', driver.status !== 'OFF_DUTY', driver.status !== 'OFF_DUTY' ? 'Driver is on duty.' : 'Driver is off duty.'));

    const now = new Date();
    const licenseValid = driver.licenseExpiryDate >= now;
    const daysUntilExpiry = Math.ceil((driver.licenseExpiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    checks.push(buildCheck(
      'DRIVER_LICENSE_VALID',
      licenseValid,
      licenseValid
        ? 'Driver licence is valid.'
        : `Driver licence expired on ${driver.licenseExpiryDate.toISOString().slice(0, 10)}.`,
      {
        licenseExpiryDate: driver.licenseExpiryDate,
        daysUntilExpiry
      }
    ));

    const activeTrip = await getDriverActiveTrip(driver.id, trip.id, tx);
    checks.push(buildCheck('DRIVER_NO_ACTIVE_TRIP', !activeTrip, activeTrip ? 'Driver is already assigned to an active trip.' : 'Driver has no active trip.'));
  }

  const blockingReasons = checks.filter(check => !check.passed).map(check => check.message);

  return serializeData({
    ready: blockingReasons.length === 0,
    checks,
    blockingReasons
  });
}

export async function listTrips(filters = {}) {
  const where = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.search) {
    where.OR = [
      { tripNumber: { contains: filters.search } },
      { source: { contains: filters.search } },
      { destination: { contains: filters.search } }
    ];
  }

  const trips = await prisma.trip.findMany({
    where,
    include: {
      vehicle: true,
      driver: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      },
      fuelLogs: true,
      expenses: true
    },
    orderBy: { createdAt: 'desc' }
  });

  return serializeData(trips);
}

export async function getTripById(id) {
  return serializeData(await ensureTripExists(id));
}

export async function createTrip(payload, user) {
  const [vehicle, driver] = await Promise.all([
    prisma.vehicle.findUnique({ where: { id: payload.vehicleId } }),
    prisma.driver.findUnique({ where: { id: payload.driverId } })
  ]);

  if (!vehicle) {
    throw new AppError('Selected vehicle does not exist.', 404, [{ field: 'vehicleId', message: 'Vehicle not found.' }]);
  }

  if (!driver) {
    throw new AppError('Selected driver does not exist.', 404, [{ field: 'driverId', message: 'Driver not found.' }]);
  }

  const cargoWeight = decimalToNumber(payload.cargoWeight);
  const maximumCapacity = decimalToNumber(vehicle.maximumLoadCapacity);
  if (cargoWeight > maximumCapacity) {
    throw new AppError(`Cargo weight (${cargoWeight} kg) exceeds vehicle's maximum load capacity (${maximumCapacity} kg).`, 409, [{ field: 'cargoWeight', message: 'Exceeds vehicle capacity.' }]);
  }

  const tripNumber = payload.tripNumber || await generateTripNumber();
  const existingTripNumber = await prisma.trip.findUnique({ where: { tripNumber } });
  if (existingTripNumber) {
    throw new AppError('Trip number already exists.', 409, [{ field: 'tripNumber', message: 'Trip number must be unique.' }]);
  }

  const trip = await prisma.$transaction(async tx => {
    const newTrip = await tx.trip.create({
      data: {
        ...payload,
        tripNumber,
        status: 'DISPATCHED',
        dispatchedAt: new Date(),
        createdById: user.id
      },
      include: {
        vehicle: true,
        driver: true,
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
      data: { status: 'ON_TRIP' }
    });

    await tx.driver.update({
      where: { id: payload.driverId },
      data: { status: 'ON_TRIP' }
    });

    await createActivityLog({
      userId: user.id,
      action: 'TRIP_CREATED',
      entityType: 'TRIP',
      entityId: String(newTrip.id),
      description: `Trip ${newTrip.tripNumber} created. Vehicle and driver status -> On Trip.`,
      metadata: { tripNumber: newTrip.tripNumber }
    }, tx);

    return newTrip;
  });

  return serializeData(trip);
}

export async function dispatchTrip(id, user) {
  const result = await prisma.$transaction(async tx => {
    const trip = await ensureTripExists(id, tx);
    const readiness = await evaluateTripReadiness(id, tx);

    if (!readiness.ready) {
      throw new AppError('Trip is not ready for dispatch.', 409, readiness.blockingReasons.map(message => ({ message })));
    }

    const dispatchedAt = new Date();
    const updatedTrip = await tx.trip.update({
      where: { id },
      data: {
        status: 'DISPATCHED',
        dispatchedAt
      },
      include: {
        vehicle: true,
        driver: true,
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
      where: { id: trip.vehicleId },
      data: { status: 'ON_TRIP' }
    });

    await tx.driver.update({
      where: { id: trip.driverId },
      data: { status: 'ON_TRIP' }
    });

    await createActivityLog({
      userId: user.id,
      action: 'TRIP_DISPATCHED',
      entityType: 'TRIP',
      entityId: String(id),
      description: `Trip ${updatedTrip.tripNumber} dispatched.`,
      metadata: { tripNumber: updatedTrip.tripNumber, dispatchedAt }
    }, tx);

    return updatedTrip;
  });

  return serializeData(result);
}

export async function completeTrip(id, payload, user) {
  const completedTrip = await prisma.$transaction(async tx => {
    const trip = await ensureTripExists(id, tx);
    if (trip.status !== 'DISPATCHED') {
      throw new AppError('Only dispatched trips can be completed.', 409);
    }

    const completedAt = new Date();
    const updatedTrip = await tx.trip.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt,
        actualDistance: payload.actualDistance,
        finalOdometer: payload.finalOdometer,
        revenue: payload.revenue
      },
      include: {
        vehicle: true,
        driver: true,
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
      where: { id: trip.vehicleId },
      data: {
        status: 'AVAILABLE',
        ...(payload.finalOdometer !== undefined ? { odometer: payload.finalOdometer } : {})
      }
    });

    await tx.driver.update({
      where: { id: trip.driverId },
      data: { status: 'AVAILABLE' }
    });

    await createActivityLog({
      userId: user.id,
      action: 'TRIP_COMPLETED',
      entityType: 'TRIP',
      entityId: String(id),
      description: `Trip ${updatedTrip.tripNumber} completed.`,
      metadata: { tripNumber: updatedTrip.tripNumber, completedAt }
    }, tx);

    return updatedTrip;
  });

  return serializeData(completedTrip);
}

export async function cancelTrip(id, user) {
  const cancelledTrip = await prisma.$transaction(async tx => {
    const trip = await ensureTripExists(id, tx);
    if (trip.status === 'COMPLETED') {
      throw new AppError('Completed trips cannot be cancelled.', 409);
    }

    if (trip.status === 'CANCELLED') {
      throw new AppError('Trip is already cancelled.', 409);
    }

    const cancelledAt = new Date();
    const updatedTrip = await tx.trip.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledAt
      },
      include: {
        vehicle: true,
        driver: true,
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

    if (trip.status === 'DISPATCHED' || trip.status === 'DRAFT') {
      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: { status: 'AVAILABLE' }
      });

      await tx.driver.update({
        where: { id: trip.driverId },
        data: { status: 'AVAILABLE' }
      });
    }

    await createActivityLog({
      userId: user.id,
      action: 'TRIP_CANCELLED',
      entityType: 'TRIP',
      entityId: String(id),
      description: `Trip ${updatedTrip.tripNumber} cancelled.`,
      metadata: { tripNumber: updatedTrip.tripNumber, cancelledAt }
    }, tx);

    return updatedTrip;
  });

  return serializeData(cancelledTrip);
}
