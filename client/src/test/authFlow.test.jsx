import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AuthProvider from '../contexts/AuthContext';
import LoginPage from '../pages/LoginPage';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import * as authService from '../services/authService';

vi.mock('../services/authService', async () => {
  const actual = await vi.importActual('../services/authService');

  return {
    ...actual,
    fetchCurrentUser: vi.fn(),
    login: vi.fn()
  };
});

function renderWithAuth(ui, initialEntries = ['/login']) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={initialEntries}>
        {ui}
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Stage 1 auth flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('redirects unauthenticated users from protected routes to login', async () => {
    authService.fetchCurrentUser.mockResolvedValueOnce({ data: { user: null } });

    renderWithAuth(
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Private dashboard</div>} />
        </Route>
        <Route path="/login" element={<div>Login screen</div>} />
      </Routes>,
      ['/dashboard']
    );

    await waitFor(() => {
      expect(screen.getByText('Login screen')).toBeInTheDocument();
    });
  });

  it('boots an existing session through /auth/me', async () => {
    localStorage.setItem(authService.AUTH_TOKEN_STORAGE_KEY, 'stored-token');
    authService.fetchCurrentUser.mockResolvedValueOnce({
      data: {
        user: {
          id: 1,
          name: 'Fleet Manager',
          email: 'fleet.manager@example.com',
          role: 'FLEET_MANAGER'
        }
      }
    });

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    );

    await waitFor(() => {
      expect(authService.fetchCurrentUser).toHaveBeenCalledTimes(1);
    });
  });

  it('logs in and surfaces invalid credential errors', async () => {
    authService.login.mockRejectedValueOnce({
      message: 'Invalid email or password.',
      fieldErrors: {}
    });

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'dispatcher@example.com' }
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrong-password' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password.')).toBeInTheDocument();
    });
  });
});
