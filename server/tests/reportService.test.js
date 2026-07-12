import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = {
  vehicle: {
    findMany: vi.fn(),
    findUnique: vi.fn()
  },
  trip: {
    findMany: vi.fn()
  },
  fuelLog: {
    findMany: vi.fn()
  },
  expense: {
    findMany: vi.fn()
  },
  maintenanceLog: {
    findMany: vi.fn()
  }
};

vi.mock('../src/db/prisma.js', () => ({
  default: prismaMock
}));

describe('reportService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('avoids division by zero in the fleet report', async () => {
    const { getFleetReport } = await import('../src/services/reportService.js');

    prismaMock.vehicle.findMany.mockResolvedValue([]);
    prismaMock.trip.findMany.mockResolvedValue([]);
    prismaMock.fuelLog.findMany.mockResolvedValue([]);
    prismaMock.expense.findMany.mockResolvedValue([]);
    prismaMock.maintenanceLog.findMany.mockResolvedValue([]);

    const report = await getFleetReport();

    expect(report.totalNonRetiredVehicles).toBe(0);
    expect(report.fleetUtilization).toBe(0);
    expect(report.fuelEfficiency).toBeNull();
    expect(report.roi).toBeNull();
  });

  it('avoids division by zero in the vehicle report', async () => {
    const { getVehicleReport } = await import('../src/services/reportService.js');

    prismaMock.vehicle.findUnique.mockResolvedValue({
      id: 10,
      registrationNumber: 'ABC-123',
      name: 'Van 1',
      status: 'AVAILABLE',
      type: 'Standard',
      region: 'NA',
      acquisitionCost: 0,
      trips: [],
      maintenanceLogs: [],
      fuelLogs: [],
      expenses: []
    });

    const report = await getVehicleReport(10);

    expect(report.vehicle.id).toBe(10);
    expect(report.fuelEfficiency).toBeNull();
    expect(report.roi).toBeNull();
  });
});
