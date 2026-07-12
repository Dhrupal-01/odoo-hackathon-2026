import apiClient, { handleApiError } from './apiClient';

export async function fetchVehicles(params = {}) {
  try {
    const res = await apiClient.get('/vehicles', { params });
    return { success: true, data: res.data.data.vehicles };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchVehicle(id) {
  try {
    const res = await apiClient.get(`/vehicles/${id}`);
    return { success: true, data: res.data.data.vehicle };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchDispatchEligibleVehicles() {
  try {
    const res = await apiClient.get('/vehicles/dispatch-eligible');
    return { success: true, data: res.data.data.vehicles };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function createVehicle(data) {
  try {
    const res = await apiClient.post('/vehicles', data);
    return { success: true, data: res.data.data.vehicle };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function updateVehicle(id, data) {
  try {
    const res = await apiClient.patch(`/vehicles/${id}`, data);
    return { success: true, data: res.data.data.vehicle };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function deleteVehicle(id) {
  try {
    const res = await apiClient.delete(`/vehicles/${id}`);
    return { success: true, data: res.data.data.vehicle };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchVehicleCostSummary(id) {
  try {
    const res = await apiClient.get(`/vehicles/${id}/cost-summary`);
    return { success: true, data: res.data.data };
  } catch (error) {
    return handleApiError(error);
  }
}
