import apiClient, { normalizeApiError } from './apiClient';
import { cleanQueryParams } from '../utils/queryParams';

export async function getVehicles(params = {}) {
  try {
    const response = await apiClient.get('/vehicles', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getDispatchEligibleVehicles() {
  try {
    const response = await apiClient.get('/vehicles/dispatch-eligible');
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getVehicle(id) {
  try {
    const response = await apiClient.get(`/vehicles/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createVehicle(payload) {
  try {
    const response = await apiClient.post('/vehicles', payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateVehicle(id, payload) {
  try {
    const response = await apiClient.patch(`/vehicles/${id}`, payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function retireVehicle(id) {
  try {
    const response = await apiClient.delete(`/vehicles/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getVehicleCostSummary(id) {
  try {
    const response = await apiClient.get(`/vehicles/${id}/cost-summary`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
