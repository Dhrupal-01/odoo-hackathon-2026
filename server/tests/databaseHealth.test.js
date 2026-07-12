import { describe, it, expect, vi } from 'vitest';
import { getDatabaseHealthStatus } from '../src/services/healthService.js';
import prisma from '../src/db/prisma.js';

// Mock the global Prisma connection client
vi.mock('../src/db/prisma.js', () => ({
  default: {
    systemCheck: {
      count: vi.fn()
    }
  }
}));

describe('Database Health Service Test with Mocked Prisma Client', () => {
  it('returns successful connection diagnostic when query succeeds', async () => {
    prisma.systemCheck.count.mockResolvedValue(3);

    const result = await getDatabaseHealthStatus();
    expect(result.status).toBe('Connected');
    expect(result.checksCount).toBe(3);
    expect(result.timestamp).toBeDefined();
  });

  it('throws validation error when database connection fails', async () => {
    prisma.systemCheck.count.mockRejectedValue(new Error('Timeout connecting to local database'));

    await expect(getDatabaseHealthStatus()).rejects.toThrow('Database service connection verification failed.');
  });
});
