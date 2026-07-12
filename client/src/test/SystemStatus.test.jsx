import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import SystemStatus from '../pages/SystemStatus';
import * as healthService from '../services/healthService';

// Mock healthService module
vi.mock('../services/healthService', () => ({
  getApiHealth: vi.fn(),
  getDatabaseHealth: vi.fn(),
  getDatabaseRecords: vi.fn()
}));

describe('SystemStatus Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders initial loading states and connection elements', async () => {
    healthService.getApiHealth.mockResolvedValue({
      success: true,
      data: { environment: 'development', timestamp: '2026-07-11T17:58:00Z' }
    });
    healthService.getDatabaseHealth.mockResolvedValue({
      success: true,
      data: { checksCount: 2 }
    });

    render(
      <MemoryRouter>
        <SystemStatus />
      </MemoryRouter>
    );

    // Initial page titles are visible immediately
    expect(screen.getByText('System Connectivity Status')).toBeInTheDocument();
    expect(screen.getByText('React Frontend Client')).toBeInTheDocument();
    expect(screen.getByText('Node.js Express Server')).toBeInTheDocument();
    expect(screen.getByText('MySQL Local Database')).toBeInTheDocument();

    // Verify resolving database check parameters
    await waitFor(() => {
      expect(screen.getByText('2 record(s) seeded')).toBeInTheDocument();
    });
  });
});
