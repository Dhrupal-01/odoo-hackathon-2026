import apiClient, { handleApiError } from './apiClient';

export async function fetchAnalytics() {
  try {
    const res = await apiClient.get('/analytics');
    return { success: true, data: res.data.data };
  } catch (error) {
    return handleApiError(error);
  }
}

export async function exportCSV() {
  try {
    const res = await apiClient.get('/analytics/export/csv', { responseType: 'blob' });
    const blob = new Blob([res.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'transitops_report.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return { success: true };
  } catch (error) {
    return handleApiError(error);
  }
}
