import apiClient, { handleApiError } from './apiClient';

/**
 * Retrieves dashboard stats.
 * Maps to GET /dashboard/stats
 */
export async function getDashboardStats() {
  try {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Retrieves recent trips.
 * Maps to GET /dashboard/recent-trips
 */
export async function getRecentTrips() {
  try {
    const response = await apiClient.get('/dashboard/recent-trips');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Retrieves recent notifications alerts.
 * Maps to GET /dashboard/notifications
 */
export async function getNotifications() {
  try {
    const response = await apiClient.get('/dashboard/notifications');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}
