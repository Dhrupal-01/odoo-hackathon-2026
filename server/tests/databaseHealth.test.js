import { describe, it, expect, vi } from 'vitest';
import { getDatabaseHealthStatus } from '../src/services/healthService.js';
import prisma from '../src/db/prisma.js';

// Mock the global Prisma connection client
vi.mock('../src/db/prisma.js', () => ({
  default: {
    $transaction: vi.fn(),
    vehicle: {
      count: vi.fn()
    },
    driver: {
      count: vi.fn()
    },
    trip: {
      count: vi.fn()
    }
  }
}));

describe('Database Health Service Test with Mocked Prisma Client', () => {
  it('returns successful connection diagnostic when query succeeds', async () => {
    prisma.vehicle.count.mockReturnValue('vehicle-count-call');
    prisma.driver.count.mockReturnValue('driver-count-call');
    prisma.trip.count.mockReturnValue('trip-count-call');
    prisma.$transaction.mockResolvedValue([3, 4, 5]);

    const result = await getDatabaseHealthStatus();
    expect(result.status).toBe('Connected');
    expect(result.checksCount).toBe(12);
    expect(result.timestamp).toBeDefined();
  });

  it('throws validation error when database connection fails', async () => {
    prisma.vehicle.count.mockReturnValue('vehicle-count-call');
    prisma.driver.count.mockReturnValue('driver-count-call');
    prisma.trip.count.mockReturnValue('trip-count-call');
    prisma.$transaction.mockRejectedValue(new Error('Timeout connecting to local database'));

    await expect(getDatabaseHealthStatus()).rejects.toThrow('Database service connection verification failed.');
  });
});
