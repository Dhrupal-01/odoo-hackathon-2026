import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = {
  vehicle: {
    findUnique: vi.fn(),
    update: vi.fn()
  },
  maintenanceLog: {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn()
  },
  $transaction: vi.fn()
};

const createActivityLogMock = vi.fn();

vi.mock('../src/db/prisma.js', () => ({
  default: prismaMock
}));

vi.mock('../src/services/activityLogService.js', () => ({
  createActivityLog: createActivityLogMock
}));

describe('maintenanceService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation(async (callback) => callback(prismaMock));
  });

  it('creates maintenance and moves the vehicle into IN_SHOP', async () => {
    const { createMaintenance } = await import('../src/services/maintenanceService.js');

    prismaMock.vehicle.findUnique.mockResolvedValue({
      id: 10,
      registrationNumber: 'ABC-123',
      status: 'AVAILABLE'
    });
    prismaMock.maintenanceLog.findFirst.mockResolvedValue(null);
    prismaMock.maintenanceLog.create.mockResolvedValue({
      id: 501,
      vehicleId: 10,
      type: 'Brake inspection',
      status: 'ACTIVE',
      vehicle: { registrationNumber: 'ABC-123' },
      createdBy: { id: 1, name: 'Fleet Manager', email: 'fleet.manager@example.com', role: 'FLEET_MANAGER' }
    });
    prismaMock.vehicle.update.mockResolvedValue({
      id: 10,
      status: 'IN_SHOP'
    });

    const result = await createMaintenance(
      { vehicleId: 10, type: 'Brake inspection', cost: 150, startDate: '2026-07-12' },
      { id: 1 }
    );

    expect(prismaMock.vehicle.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: { status: 'IN_SHOP' }
    });
    expect(createActivityLogMock).toHaveBeenCalledTimes(1);
    expect(result.status).toBe('ACTIVE');
  });

  it('rejects duplicate active maintenance for the same vehicle', async () => {
    const { createMaintenance } = await import('../src/services/maintenanceService.js');

    prismaMock.vehicle.findUnique.mockResolvedValue({
      id: 10,
      registrationNumber: 'ABC-123',
      status: 'AVAILABLE'
    });
    prismaMock.maintenanceLog.findFirst.mockResolvedValue({
      id: 88,
      vehicleId: 10,
      status: 'ACTIVE'
    });

    await expect(createMaintenance({ vehicleId: 10, type: 'Brake inspection' }, { id: 1 })).rejects.toMatchObject({
      statusCode: 409,
      message: 'Vehicle already has active maintenance.'
    });
  });

  it('rejects maintenance for a vehicle currently on a trip', async () => {
    const { createMaintenance } = await import('../src/services/maintenanceService.js');

    prismaMock.vehicle.findUnique.mockResolvedValue({
      id: 10,
      registrationNumber: 'DEF-456',
      status: 'ON_TRIP'
    });

    await expect(createMaintenance({ vehicleId: 10, type: 'Brake inspection' }, { id: 1 })).rejects.toMatchObject({
      statusCode: 409,
      message: 'Vehicle is currently on a trip and cannot enter maintenance.'
    });
  });

  it('completes active maintenance and restores the vehicle to AVAILABLE', async () => {
    const { completeMaintenance } = await import('../src/services/maintenanceService.js');

    prismaMock.maintenanceLog.findUnique.mockResolvedValue({
      id: 501,
      vehicleId: 10,
      type: 'Brake inspection',
      status: 'ACTIVE',
      vehicle: {
        id: 10,
        registrationNumber: 'ABC-123',
        status: 'IN_SHOP'
      },
      createdBy: { id: 1, name: 'Fleet Manager', email: 'fleet.manager@example.com', role: 'FLEET_MANAGER' }
    });
    prismaMock.maintenanceLog.update.mockResolvedValue({
      id: 501,
      status: 'COMPLETED',
      vehicle: { registrationNumber: 'ABC-123' },
      createdBy: { id: 1, name: 'Fleet Manager', email: 'fleet.manager@example.com', role: 'FLEET_MANAGER' }
    });
    prismaMock.vehicle.update.mockResolvedValue({
      id: 10,
      status: 'AVAILABLE'
    });

    const result = await completeMaintenance(501, { id: 1 });

    expect(prismaMock.vehicle.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: { status: 'AVAILABLE' }
    });
    expect(result.status).toBe('COMPLETED');
  });
});
