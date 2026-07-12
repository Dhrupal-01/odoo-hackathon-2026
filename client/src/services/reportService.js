import apiClient, { normalizeApiError } from './apiClient';

export async function getFleetReport() {
  try {
    const response = await apiClient.get('/reports/fleet');
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getVehicleReport(id) {
  try {
    const response = await apiClient.get(`/reports/vehicles/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
