import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReportsPage from '../pages/ReportsPage';
import * as reportService from '../services/reportService';
import * as vehicleService from '../services/vehicleService';

vi.mock('../services/reportService', () => ({
  getFleetReport: vi.fn(),
  getVehicleReport: vi.fn()
}));

vi.mock('../services/vehicleService', () => ({
  getVehicles: vi.fn()
}));

describe('ReportsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders unavailable metrics without NaN or Infinity', async () => {
    reportService.getFleetReport.mockResolvedValue({
      data: {
        fleetUtilization: 0,
        totalDistance: 0,
        totalFuelConsumed: 0,
        totalOperationalCost: 0,
        totalCompletedTripRevenue: 0,
        totalNonRetiredVehicles: 0,
        availableVehicles: 0,
        onTripVehicles: 0,
        inShopVehicles: 0,
        fuelEfficiency: null,
        fuelCost: 0,
        maintenanceCost: 0,
        otherExpenseCost: 0,
        roi: null
      }
    });
    vehicleService.getVehicles.mockResolvedValue({
      data: {
        vehicles: [
          { id: 1, registrationNumber: 'ABC-123', name: 'Van 1' }
        ]
      }
    });
    reportService.getVehicleReport.mockResolvedValue({
      data: {
        vehicle: {
          id: 1,
          registrationNumber: 'ABC-123',
          name: 'Van 1'
        },
        totalDistance: 0,
        fuelEfficiency: null,
        fuelCost: 0,
        maintenanceCost: 0,
        roi: null,
        recentTrips: [],
        recentMaintenance: []
      }
    });

    render(<ReportsPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Not enough data').length).toBeGreaterThan(0);
    });

    expect(screen.queryByText('NaN')).not.toBeInTheDocument();
    expect(screen.queryByText('Infinity')).not.toBeInTheDocument();
  });
});
