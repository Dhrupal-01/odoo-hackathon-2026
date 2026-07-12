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
    // Perform a lightweight record count query to assert DB communication
    const count = await prisma.systemCheck.count();
    
    return {
      status: 'Connected',
      checksCount: count,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Database connection test failed:', error.message);
    throw new Error('Database service connection verification failed.');
  }
}

/**
 * Returns seeded SystemCheck table records.
 */
export async function getDatabaseSystemChecks() {
  return prisma.systemCheck.findMany({
    orderBy: { id: 'asc' }
  });
}
