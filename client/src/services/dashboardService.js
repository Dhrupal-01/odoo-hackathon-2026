import apiClient, { handleApiError } from './apiClient';

export async function fetchDashboardSummary(params = {}) {
  try {
    const res = await apiClient.get('/dashboard/summary', { params });
    return { success: true, data: res.data.data };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchDashboardAlerts(params = {}) {
  try {
    const res = await apiClient.get('/dashboard/alerts', { params });
    return { success: true, data: res.data.data };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchRecentActivity() {
  try {
    const res = await apiClient.get('/dashboard/recent-activity');
    return { success: true, data: res.data.data.records };
  } catch (error) {
    return handleApiError(error);
  }
}
