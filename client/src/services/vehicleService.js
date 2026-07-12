import apiClient, { handleApiError } from './apiClient';

const DEMO_VEHICLES = [
  { id: 1, registrationNumber: 'KA-01-F-1234', name: 'Volvo FH16', type: 'Truck', region: 'Bengaluru', maximumLoadCapacity: 18000, odometer: 47200, acquisitionCost: 8500000, status: 'AVAILABLE' },
  { id: 2, registrationNumber: 'KA-01-G-5678', name: 'Scania R500', type: 'Truck', region: 'Bengaluru', maximumLoadCapacity: 16000, odometer: 33500, acquisitionCost: 7800000, status: 'ON_TRIP' },
  { id: 3, registrationNumber: 'KA-01-H-9012', name: 'MAN TGX', type: 'Truck', region: 'Mysuru', maximumLoadCapacity: 14000, odometer: 62000, acquisitionCost: 6900000, status: 'IN_SHOP' },
  { id: 4, registrationNumber: 'KA-01-J-3456', name: 'Mercedes Actros', type: 'Truck', region: 'Bengaluru', maximumLoadCapacity: 17000, odometer: 28500, acquisitionCost: 8200000, status: 'AVAILABLE' },
];

/** GET /api/vehicles */
export async function getVehicles(filters = {}) {
  try {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.type) params.type = filters.type;
    if (filters.region) params.region = filters.region;
    if (filters.search) params.search = filters.search;
    const res = await apiClient.get('/vehicles', { params });
    const vehicles = res.data.data?.vehicles ?? [];
    return { success: true, data: vehicles.length ? vehicles : DEMO_VEHICLES };
  } catch (e) {
    return { success: true, data: DEMO_VEHICLES, demo: true };
  }
}

/** GET /api/vehicles/dispatch-eligible */
export async function getDispatchEligibleVehicles() {
  try {
    const res = await apiClient.get('/vehicles/dispatch-eligible');
    return { success: true, data: res.data.data?.vehicles ?? [] };
  } catch (e) {
    return handleApiError(e);
  }
}

/** GET /api/vehicles/:id */
export async function getVehicleById(id) {
  try {
    const res = await apiClient.get(`/vehicles/${id}`);
    return { success: true, data: res.data.data?.vehicle };
  } catch (e) {
    return handleApiError(e);
  }
}

/** GET /api/vehicles/:id/cost-summary */
export async function getVehicleCosts(id) {
  try {
    const res = await apiClient.get(`/vehicles/${id}/cost-summary`);
    return { success: true, data: res.data.data };
  } catch (e) {
    return handleApiError(e);
  }
}

/** POST /api/vehicles */
export async function createVehicle(payload) {
  try {
    const res = await apiClient.post('/vehicles', payload);
    return { success: true, data: res.data.data?.vehicle };
  } catch (e) {
    return handleApiError(e);
  }
}

/** PATCH /api/vehicles/:id */
export async function updateVehicle(id, payload) {
  try {
    const res = await apiClient.patch(`/vehicles/${id}`, payload);
    return { success: true, data: res.data.data?.vehicle };
  } catch (e) {
    return handleApiError(e);
  }
}

/** DELETE /api/vehicles/:id */
export async function deleteVehicle(id) {
  try {
    const res = await apiClient.delete(`/vehicles/${id}`);
    return { success: true, data: res.data.data?.vehicle };
  } catch (e) {
    return handleApiError(e);
  }
}
