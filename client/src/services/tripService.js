import apiClient, { handleApiError } from './apiClient';

const DEMO_TRIPS = [
  { id: 1, tripNumber: 'TRIP-1024', source: 'Bengaluru Depot', destination: 'Pune Warehouse', cargoWeight: 12000, plannedDistance: 842, status: 'DISPATCHED', vehicle: { name: 'Scania R500' }, driver: { name: 'Sarah Connor' } },
  { id: 2, tripNumber: 'TRIP-1023', source: 'Mysuru Hub', destination: 'Chennai Port', cargoWeight: 9500, plannedDistance: 486, status: 'COMPLETED', vehicle: { name: 'Mercedes Actros' }, driver: { name: 'Jane Smith' } },
  { id: 3, tripNumber: 'TRIP-1022', source: 'Bengaluru Depot', destination: 'Hyderabad DC', cargoWeight: 8000, plannedDistance: 574, status: 'DRAFT', vehicle: { name: 'Volvo FH16' }, driver: { name: 'Marcus Vance' } },
];

/** GET /api/trips */
export async function getTrips(filters = {}) {
  try {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.search) params.search = filters.search;
    const res = await apiClient.get('/trips', { params });
    const trips = res.data.data?.trips ?? [];
    return { success: true, data: trips.length ? trips : DEMO_TRIPS };
  } catch (e) {
    return { success: true, data: DEMO_TRIPS, demo: true };
  }
}

/** GET /api/trips/:id */
export async function getTripById(id) {
  try {
    const res = await apiClient.get(`/trips/${id}`);
    return { success: true, data: res.data.data?.trip };
  } catch (e) {
    return handleApiError(e);
  }
}

/** POST /api/trips */
export async function createTrip(payload) {
  try {
    const res = await apiClient.post('/trips', payload);
    return { success: true, data: res.data.data?.trip };
  } catch (e) {
    return handleApiError(e);
  }
}

/** POST /api/trips/:id/readiness */
export async function checkTripReadiness(id) {
  try {
    const res = await apiClient.post(`/trips/${id}/readiness`);
    return { success: true, data: res.data.data };
  } catch (e) {
    return handleApiError(e);
  }
}

/** POST /api/trips/:id/dispatch */
export async function dispatchTrip(id) {
  try {
    const res = await apiClient.post(`/trips/${id}/dispatch`);
    return { success: true, data: res.data.data?.trip };
  } catch (e) {
    return handleApiError(e);
  }
}

/** POST /api/trips/:id/complete */
export async function completeTrip(id, payload) {
  try {
    const res = await apiClient.post(`/trips/${id}/complete`, payload);
    return { success: true, data: res.data.data?.trip };
  } catch (e) {
    return handleApiError(e);
  }
}

/** POST /api/trips/:id/cancel */
export async function cancelTrip(id) {
  try {
    const res = await apiClient.post(`/trips/${id}/cancel`);
    return { success: true, data: res.data.data?.trip };
  } catch (e) {
    return handleApiError(e);
  }
}
