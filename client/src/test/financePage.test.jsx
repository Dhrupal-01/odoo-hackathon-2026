import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FinancePage from '../pages/FinancePage';
import * as financeService from '../services/financeService';
import * as tripService from '../services/tripService';
import * as vehicleService from '../services/vehicleService';

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 4,
      role: 'FINANCIAL_ANALYST'
    }
  })
}));

vi.mock('../hooks/useToast', () => ({
  useToast: () => ({
    showToast: vi.fn()
  })
}));

vi.mock('../services/financeService', () => ({
  getFuelLogs: vi.fn(),
  getExpenses: vi.fn(),
  createFuelLog: vi.fn(),
  createExpense: vi.fn()
}));

vi.mock('../services/tripService', () => ({
  getTrips: vi.fn()
}));

vi.mock('../services/vehicleService', () => ({
  getVehicles: vi.fn()
}));

describe('FinancePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads for financial analysts without requiring trip list access', async () => {
    vehicleService.getVehicles.mockResolvedValue({
      data: {
        vehicles: [
          {
            id: 1,
            registrationNumber: 'ABC-123',
            name: 'Van 1',
            odometer: 5000
          }
        ]
      }
    });
    financeService.getFuelLogs.mockResolvedValue({
      data: {
        records: []
      }
    });
    financeService.getExpenses.mockResolvedValue({
      data: {
        records: []
      }
    });

    render(<FinancePage />);

    await waitFor(() => {
      expect(screen.getByText('Finance')).toBeInTheDocument();
      expect(screen.getByText('Trip linking is optional here. Your role can create finance records without direct trip-list access.')).toBeInTheDocument();
      expect(screen.getByText('No fuel logs')).toBeInTheDocument();
    });

    expect(tripService.getTrips).not.toHaveBeenCalled();
  });
});
