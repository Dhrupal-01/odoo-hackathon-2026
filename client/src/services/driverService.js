import apiClient, { normalizeApiError } from './apiClient';
import { cleanQueryParams } from '../utils/queryParams';

export async function getDrivers(params = {}) {
  try {
    const response = await apiClient.get('/drivers', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getDispatchEligibleDrivers() {
  try {
    const response = await apiClient.get('/drivers/dispatch-eligible');
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getDriver(id) {
  try {
    const response = await apiClient.get(`/drivers/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createDriver(payload) {
  try {
    const response = await apiClient.post('/drivers', payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateDriver(id, payload) {
  try {
    const response = await apiClient.patch(`/drivers/${id}`, payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function archiveDriver(id) {
  try {
    const response = await apiClient.delete(`/drivers/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
