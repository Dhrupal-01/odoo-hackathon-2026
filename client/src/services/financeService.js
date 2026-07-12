import apiClient, { normalizeApiError } from './apiClient';
import { cleanQueryParams } from '../utils/queryParams';

export async function getFuelLogs(params = {}) {
  try {
    const response = await apiClient.get('/fuel-logs', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createFuelLog(payload) {
  try {
    const response = await apiClient.post('/fuel-logs', payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getExpenses(params = {}) {
  try {
    const response = await apiClient.get('/expenses', {
      params: cleanQueryParams(params)
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createExpense(payload) {
  try {
    const response = await apiClient.post('/expenses', payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
