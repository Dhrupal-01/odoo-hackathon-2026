import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = {
  vehicle: {
    findUnique: vi.fn()
  },
  trip: {
    findUnique: vi.fn()
  },
  fuelLog: {
    create: vi.fn()
  },
  expense: {
    create: vi.fn()
  }
};

const createActivityLogMock = vi.fn();

vi.mock('../src/db/prisma.js', () => ({
  default: prismaMock
}));

vi.mock('../src/services/activityLogService.js', () => ({
  createActivityLog: createActivityLogMock
}));

describe('fuelLogService and expenseService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a fuel log when the vehicle and trip match', async () => {
    const { createFuelLog } = await import('../src/services/fuelLogService.js');

    prismaMock.vehicle.findUnique.mockResolvedValue({
      id: 10,
      registrationNumber: 'ABC-123'
    });
    prismaMock.trip.findUnique.mockResolvedValue({
      id: 20,
      tripNumber: 'TRIP-123',
      vehicleId: 10
    });
    prismaMock.fuelLog.create.mockResolvedValue({
      id: 301,
      vehicleId: 10,
      tripId: 20,
      liters: 25,
      cost: 40
    });

    const result = await createFuelLog({
      vehicleId: 10,
      tripId: 20,
      liters: 25,
      cost: 40,
      date: '2026-07-12'
    }, { id: 1 });

    expect(prismaMock.fuelLog.create).toHaveBeenCalledTimes(1);
    expect(createActivityLogMock).toHaveBeenCalledTimes(1);
    expect(result.id).toBe(301);
  });

  it('rejects mismatched trip and vehicle on fuel log creation', async () => {
    const { createFuelLog } = await import('../src/services/fuelLogService.js');

    prismaMock.vehicle.findUnique.mockResolvedValue({
      id: 10,
      registrationNumber: 'ABC-123'
    });
    prismaMock.trip.findUnique.mockResolvedValue({
      id: 20,
      tripNumber: 'TRIP-123',
      vehicleId: 99
    });

    await expect(createFuelLog({
      vehicleId: 10,
      tripId: 20,
      liters: 25,
      cost: 40,
      date: '2026-07-12'
    }, { id: 1 })).rejects.toMatchObject({
      statusCode: 400,
      message: 'Selected trip does not belong to the selected vehicle.'
    });
  });

  it('creates an expense when the vehicle and trip match', async () => {
    const { createExpense } = await import('../src/services/expenseService.js');

    prismaMock.vehicle.findUnique.mockResolvedValue({
      id: 10,
      registrationNumber: 'ABC-123'
    });
    prismaMock.trip.findUnique.mockResolvedValue({
      id: 20,
      tripNumber: 'TRIP-123',
      vehicleId: 10
    });
    prismaMock.expense.create.mockResolvedValue({
      id: 401,
      vehicleId: 10,
      tripId: 20,
      type: 'TOLL',
      amount: 15
    });

    const result = await createExpense({
      vehicleId: 10,
      tripId: 20,
      type: 'TOLL',
      amount: 15,
      date: '2026-07-12'
    }, { id: 1 });

    expect(prismaMock.expense.create).toHaveBeenCalledTimes(1);
    expect(createActivityLogMock).toHaveBeenCalledTimes(1);
    expect(result.id).toBe(401);
  });
});
