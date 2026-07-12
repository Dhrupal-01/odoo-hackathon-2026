import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ToastProvider from '../contexts/ToastContext';
import TripDetailPage from '../pages/TripDetailPage';
import * as tripService from '../services/tripService';

const useAuthMock = vi.fn();

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => useAuthMock()
}));

vi.mock('../services/tripService', () => ({
  getTrip: vi.fn(),
  getTripReadiness: vi.fn(),
  dispatchTrip: vi.fn(),
  completeTrip: vi.fn(),
  cancelTrip: vi.fn()
}));

function renderTripDetail() {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={['/trips/12']}>
        <Routes>
          <Route path="/trips/:id" element={<TripDetailPage />} />
        </Routes>
      </MemoryRouter>
    </ToastProvider>
  );
}

const tripFixture = {
  id: 12,
  tripNumber: 'TRIP-12',
  source: 'Warehouse A',
  destination: 'Site B',
  cargoWeight: 400,
  plannedDistance: 120,
  revenue: 0,
  status: 'DRAFT',
  createdAt: '2026-07-12T10:00:00.000Z',
  vehicle: {
    id: 1,
    registrationNumber: 'ABC-123',
    name: 'Van 1',
    odometer: 5000
  },
  driver: {
    id: 2,
    name: 'Alex Driver'
  },
  createdBy: {
    name: 'Dispatcher'
  }
};

describe('Trip readiness panel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthMock.mockReturnValue({
      user: {
        role: 'DISPATCHER'
      }
    });
  });

  it('disables dispatch when readiness is blocked', async () => {
    tripService.getTrip.mockResolvedValue({
      data: { trip: tripFixture }
    });
    tripService.getTripReadiness.mockResolvedValue({
      data: {
        ready: false,
        checks: [
          {
            code: 'CARGO_WITHIN_CAPACITY',
            passed: false,
            message: 'Cargo exceeds vehicle capacity by 120 kg.'
          }
        ],
        blockingReasons: ['Cargo exceeds vehicle capacity by 120 kg.']
      }
    });

    renderTripDetail();

    await waitFor(() => {
      expect(screen.getByText('Dispatch blocked')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Dispatch' })).toBeDisabled();
    });
  });

  it('enables dispatch when readiness passes', async () => {
    tripService.getTrip.mockResolvedValue({
      data: { trip: tripFixture }
    });
    tripService.getTripReadiness.mockResolvedValue({
      data: {
        ready: true,
        checks: [
          {
            code: 'VEHICLE_AVAILABLE',
            passed: true,
            message: 'Vehicle is available.'
          }
        ],
        blockingReasons: []
      }
    });

    renderTripDetail();

    await waitFor(() => {
      expect(screen.getByText('Ready to dispatch')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Dispatch' })).toBeEnabled();
    });
  });

  it('shows an informational message instead of blocked readiness for dispatched trips', async () => {
    tripService.getTrip.mockResolvedValue({
      data: {
        trip: {
          ...tripFixture,
          status: 'DISPATCHED',
          dispatchedAt: '2026-07-12T11:00:00.000Z'
        }
      }
    });

    renderTripDetail();

    await waitFor(() => {
      expect(screen.getByText('This trip is already dispatched. Dispatch readiness checks are only required while a trip is in draft.')).toBeInTheDocument();
    });

    expect(tripService.getTripReadiness).not.toHaveBeenCalled();
    expect(screen.queryByText('Dispatch blocked')).not.toBeInTheDocument();
  });

  it('does not load readiness or show trip actions for fleet managers', async () => {
    useAuthMock.mockReturnValue({
      user: {
        role: 'FLEET_MANAGER'
      }
    });
    tripService.getTrip.mockResolvedValue({
      data: { trip: tripFixture }
    });

    renderTripDetail();

    await waitFor(() => {
      expect(screen.getByText('You can review trip details here. Readiness checks and lifecycle actions are available to dispatchers only.')).toBeInTheDocument();
      expect(screen.getByText('Dispatch readiness is restricted to dispatcher workflows.')).toBeInTheDocument();
    });

    expect(tripService.getTripReadiness).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Dispatch' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Refresh readiness' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel trip' })).not.toBeInTheDocument();
  });
});
