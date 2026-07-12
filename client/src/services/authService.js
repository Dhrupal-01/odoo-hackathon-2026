import apiClient, { handleApiError } from './apiClient';

/**
 * Login with email + password.
 * POST /api/auth/login
 */
export async function login(email, password) {
  try {
    const response = await apiClient.post('/auth/login', { email, password });
    return { success: true, data: response.data };
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Register employee account.
 * POST /api/auth/register
 */
export async function register(userData) {
  try {
    const response = await apiClient.post('/auth/register', userData);
    return { success: true, data: response.data };
  } catch (error) {
    return handleApiError(error);
  }
}

/** Clear stored auth token and user info */
export function logout() {
  localStorage.removeItem('transitops_token');
  localStorage.removeItem('transitops_user');
}

/** Get stored user info */
export function getUser() {
  const raw = localStorage.getItem('transitops_user');
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}
