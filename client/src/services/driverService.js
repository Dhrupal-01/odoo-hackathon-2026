import apiClient, { handleApiError } from './apiClient';

const DEMO_DRIVERS = [
  { id: 1, name: 'Marcus Vance', licenseNumber: 'KA-DL-1024', licenseCategory: 'Heavy', licenseExpiryDate: '2028-09-15', contactNumber: '9876543210', safetyScore: 96, status: 'AVAILABLE', region: 'Bengaluru' },
  { id: 2, name: 'Sarah Connor', licenseNumber: 'KA-DL-1025', licenseCategory: 'Heavy', licenseExpiryDate: '2027-06-10', contactNumber: '9876543211', safetyScore: 98, status: 'ON_TRIP', region: 'Bengaluru' },
  { id: 3, name: 'John Doe', licenseNumber: 'KA-DL-1026', licenseCategory: 'Medium', licenseExpiryDate: '2026-08-01', contactNumber: '9876543212', safetyScore: 90, status: 'OFF_DUTY', region: 'Mysuru' },
  { id: 4, name: 'Jane Smith', licenseNumber: 'KA-DL-1027', licenseCategory: 'Heavy', licenseExpiryDate: '2026-07-20', contactNumber: '9876543213', safetyScore: 94, status: 'AVAILABLE', region: 'Bengaluru' },
];

/** GET /api/drivers */
export async function getDrivers(filters = {}) {
  try {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.region) params.region = filters.region;
    if (filters.licenseCategory) params.licenseCategory = filters.licenseCategory;
    if (filters.search) params.search = filters.search;
    const res = await apiClient.get('/drivers', { params });
    const drivers = res.data.data?.drivers ?? [];
    return { success: true, data: drivers.length ? drivers : DEMO_DRIVERS };
  } catch (e) {
    return { success: true, data: DEMO_DRIVERS, demo: true };
  }
}

/** GET /api/drivers/dispatch-eligible */
export async function getDispatchEligibleDrivers() {
  try {
    const res = await apiClient.get('/drivers/dispatch-eligible');
    return { success: true, data: res.data.data?.drivers ?? [] };
  } catch (e) {
    return handleApiError(e);
  }
}

/** GET /api/drivers/:id */
export async function getDriverById(id) {
  try {
    const res = await apiClient.get(`/drivers/${id}`);
    return { success: true, data: res.data.data?.driver };
  } catch (e) {
    return handleApiError(e);
  }
}

/** POST /api/drivers */
export async function createDriver(payload) {
  try {
    const res = await apiClient.post('/drivers', payload);
    return { success: true, data: res.data.data?.driver };
  } catch (e) {
    return handleApiError(e);
  }
}

/** PATCH /api/drivers/:id */
export async function updateDriver(id, payload) {
  try {
    const res = await apiClient.patch(`/drivers/${id}`, payload);
    return { success: true, data: res.data.data?.driver };
  } catch (e) {
    return handleApiError(e);
  }
}

/** DELETE /api/drivers/:id */
export async function deleteDriver(id) {
  try {
    const res = await apiClient.delete(`/drivers/${id}`);
    return { success: true, data: res.data.data?.driver };
  } catch (e) {
    return handleApiError(e);
  }
}
