import apiClient, { handleApiError } from './apiClient';

// Fuel Logs
export async function fetchFuelLogs(params = {}) {
  try {
    const res = await apiClient.get('/fuel-expenses/fuel', { params });
    return { success: true, data: res.data.data.logs };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function createFuelLog(data) {
  try {
    const res = await apiClient.post('/fuel-expenses/fuel', data);
    return { success: true, data: res.data.data.log };
  } catch (error) {
    return handleApiError(error);
  }
}

// Expenses
export async function fetchExpenses(params = {}) {
  try {
    const res = await apiClient.get('/fuel-expenses/expenses', { params });
    return { success: true, data: res.data.data.expenses };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function createExpense(data) {
  try {
    const res = await apiClient.post('/fuel-expenses/expenses', data);
    return { success: true, data: res.data.data.expense };
  } catch (error) {
    return handleApiError(error);
  }
}
