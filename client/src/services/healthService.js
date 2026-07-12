import apiClient, { handleApiError } from './apiClient';

/**
 * Verifies standard API connectivity.
 * Maps to GET /health
 */
export async function getApiHealth() {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Verifies database health query execution.
 * Maps to GET /health/database
 */
export async function getDatabaseHealth() {
  try {
    const response = await apiClient.get('/health/database');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Retrieves seeded system verification checks.
 * Maps to GET /health/database/records
 */
export async function getDatabaseRecords() {
  try {
    const response = await apiClient.get('/health/database/records');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
}
