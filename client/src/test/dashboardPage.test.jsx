import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import * as dashboardService from '../services/dashboardService';
import * as tripService from '../services/tripService';
import * as vehicleService from '../services/vehicleService';

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      role: 'FLEET_MANAGER'
    }
  })
}));

vi.mock('../services/dashboardService', () => ({
  getDashboardSummary: vi.fn(),
  getDashboardAlerts: vi.fn(),
  getDashboardActivity: vi.fn()
}));

vi.mock('../services/tripService', () => ({
  getTrips: vi.fn()
}));

vi.mock('../services/vehicleService', () => ({
  getVehicles: vi.fn()
}));

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders live KPI data from the backend service layer', async () => {
    dashboardService.getDashboardSummary.mockResolvedValue({
      data: {
        activeVehicles: 4,
        availableVehicles: 3,
        vehiclesInMaintenance: 1,
        activeTrips: 2,
        pendingTrips: 1,
        driversOnDuty: 2,
        fleetUtilizationPercentage: 50,
        totalOperationalCost: 1200.5
      }
    });
    dashboardService.getDashboardAlerts.mockResolvedValue({
      data: {
        expiredLicences: [],
        expiringLicences: [],
        activeMaintenance: []
      }
    });
    dashboardService.getDashboardActivity.mockResolvedValue({
      data: {
        records: [
          {
            id: 1,
            description: 'Trip TRIP-123 created in draft state.',
            action: 'TRIP_CREATED',
            createdAt: '2026-07-12T10:00:00.000Z',
            user: { name: 'Dispatcher' }
          }
        ]
      }
    });
    tripService.getTrips.mockResolvedValue({
      data: {
        trips: []
      }
    });
    vehicleService.getVehicles.mockResolvedValue({
      data: {
        vehicles: [
          { id: 1, type: 'Standard', region: 'NA' }
        ]
      }
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('$1,200.50')).toBeInTheDocument();
      expect(screen.getByText('Trip TRIP-123 created in draft state.')).toBeInTheDocument();
      expect(screen.getByText('Register Vehicle')).toBeInTheDocument();
    });
  });
});
