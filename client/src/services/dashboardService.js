import apiClient, { normalizeApiError } from './apiClient';
import { cleanQueryParams } from '../utils/queryParams';

export async function getDashboardSummary(params = {}) {
  try {
    const response = await apiClient.get('/dashboard/summary', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getDashboardAlerts(params = {}) {
  try {
    const response = await apiClient.get('/dashboard/alerts', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getDashboardActivity() {
  try {
    const response = await apiClient.get('/dashboard/recent-activity');
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
