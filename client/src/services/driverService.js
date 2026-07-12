import apiClient, { handleApiError } from './apiClient';

export async function fetchDrivers(params = {}) {
  try {
    const res = await apiClient.get('/drivers', { params });
    return { success: true, data: res.data.data.drivers };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchDriver(id) {
  try {
    const res = await apiClient.get(`/drivers/${id}`);
    return { success: true, data: res.data.data.driver };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchDispatchEligibleDrivers() {
  try {
    const res = await apiClient.get('/drivers/dispatch-eligible');
    return { success: true, data: res.data.data.drivers };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function createDriver(data) {
  try {
    const res = await apiClient.post('/drivers', data);
    return { success: true, data: res.data.data.driver };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function updateDriver(id, data) {
  try {
    const res = await apiClient.patch(`/drivers/${id}`, data);
    return { success: true, data: res.data.data.driver };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function deleteDriver(id) {
  try {
    const res = await apiClient.delete(`/drivers/${id}`);
    return { success: true, data: res.data.data.driver };
  } catch (error) {
    return handleApiError(error);
  }
}
