import apiClient, { handleApiError } from './apiClient';

export async function fetchMaintenanceLogs(params = {}) {
  try {
    const res = await apiClient.get('/maintenance', { params });
    return { success: true, data: res.data.data.logs };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function createMaintenanceLog(data) {
  try {
    const res = await apiClient.post('/maintenance', data);
    return { success: true, data: res.data.data.log };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function completeMaintenanceLog(id) {
  try {
    const res = await apiClient.post(`/maintenance/${id}/complete`);
    return { success: true, data: res.data.data.log };
  } catch (error) {
    return handleApiError(error);
  }
}
