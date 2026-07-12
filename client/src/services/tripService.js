import apiClient, { handleApiError } from './apiClient';

export async function fetchTrips(params = {}) {
  try {
    const res = await apiClient.get('/trips', { params });
    return { success: true, data: res.data.data.trips };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function fetchTrip(id) {
  try {
    const res = await apiClient.get(`/trips/${id}`);
    return { success: true, data: res.data.data.trip };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function createTrip(data) {
  try {
    const res = await apiClient.post('/trips', data);
    return { success: true, data: res.data.data.trip };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function dispatchTrip(id) {
  try {
    const res = await apiClient.post(`/trips/${id}/dispatch`);
    return { success: true, data: res.data.data.trip };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function completeTrip(id, data = {}) {
  try {
    const res = await apiClient.post(`/trips/${id}/complete`, data);
    return { success: true, data: res.data.data.trip };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function cancelTrip(id) {
  try {
    const res = await apiClient.post(`/trips/${id}/cancel`);
    return { success: true, data: res.data.data.trip };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function checkTripReadiness(id) {
  try {
    const res = await apiClient.post(`/trips/${id}/readiness`);
    return { success: true, data: res.data.data };
  } catch (error) {
    return handleApiError(error);
  }
}
