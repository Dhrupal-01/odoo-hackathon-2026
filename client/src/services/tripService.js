import apiClient, { normalizeApiError } from './apiClient';
import { cleanQueryParams } from '../utils/queryParams';

export async function getTrips(params = {}) {
  try {
    const response = await apiClient.get('/trips', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getTrip(id) {
  try {
    const response = await apiClient.get(`/trips/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createTrip(payload) {
  try {
    const response = await apiClient.post('/trips', payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getTripReadiness(id) {
  try {
    const response = await apiClient.post(`/trips/${id}/readiness`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function dispatchTrip(id) {
  try {
    const response = await apiClient.post(`/trips/${id}/dispatch`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function completeTrip(id, payload) {
  try {
    const response = await apiClient.post(`/trips/${id}/complete`, payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelTrip(id) {
  try {
    const response = await apiClient.post(`/trips/${id}/cancel`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
