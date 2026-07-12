import prisma from '../db/prisma.js';
import config from '../config/env.js';

/**
 * Returns API application server diagnostic details.
 */
export function getApiHealthStatus() {
  return {
    status: 'Healthy',
    environment: config.NODE_ENV,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  };
}

/**
 * Checks MySQL database integration status using a lightweight Prisma query.
 */
export async function getDatabaseHealthStatus() {
  try {
    const [vehicleCount, driverCount, tripCount] = await prisma.$transaction([
      prisma.vehicle.count(),
      prisma.driver.count(),
      prisma.trip.count()
    ]);
    
    return {
      status: 'Connected',
      checksCount: vehicleCount + driverCount + tripCount,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Database connection test failed:', error.message);
    throw new Error('Database service connection verification failed.');
  }
}

/**
 * Returns a simple snapshot of current operational table counts.
 */
export async function getDatabaseSystemChecks() {
  const [users, vehicles, drivers, trips, maintenanceLogs, fuelLogs, expenses, activityLogs] = await prisma.$transaction([
    prisma.user.count(),
    prisma.vehicle.count(),
    prisma.driver.count(),
    prisma.trip.count(),
    prisma.maintenanceLog.count(),
    prisma.fuelLog.count(),
    prisma.expense.count(),
    prisma.activityLog.count()
  ]);

  return [
    { name: 'users', status: users },
    { name: 'vehicles', status: vehicles },
    { name: 'drivers', status: drivers },
    { name: 'trips', status: trips },
    { name: 'maintenanceLogs', status: maintenanceLogs },
    { name: 'fuelLogs', status: fuelLogs },
    { name: 'expenses', status: expenses },
    { name: 'activityLogs', status: activityLogs }
  ];
}
