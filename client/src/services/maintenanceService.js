import apiClient, { normalizeApiError } from './apiClient';
import { cleanQueryParams } from '../utils/queryParams';

export async function getMaintenanceRecords(params = {}) {
  try {
    const response = await apiClient.get('/maintenance', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMaintenanceRecord(id) {
  try {
    const response = await apiClient.get(`/maintenance/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createMaintenance(payload) {
  try {
    const response = await apiClient.post('/maintenance', payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function completeMaintenance(id) {
  try {
    const response = await apiClient.post(`/maintenance/${id}/complete`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelMaintenance(id) {
  try {
    const response = await apiClient.post(`/maintenance/${id}/cancel`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
