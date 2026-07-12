import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  createVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicleCostSummary,
  listDispatchEligibleVehicles,
  listVehicles,
  updateVehicle
} from '../services/vehicleService.js';

export const getVehicles = asyncHandler(async (req, res) => {
  const vehicles = await listVehicles(req.validated.query);
  return sendSuccess(res, { message: 'Vehicles retrieved successfully.', data: { vehicles } });
});

export const getDispatchEligibleVehicles = asyncHandler(async (req, res) => {
  const vehicles = await listDispatchEligibleVehicles();
  return sendSuccess(res, { message: 'Dispatch-eligible vehicles retrieved successfully.', data: { vehicles } });
});

export const getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await getVehicleById(req.validated.params.id);
  return sendSuccess(res, { message: 'Vehicle retrieved successfully.', data: { vehicle } });
});

export const postVehicle = asyncHandler(async (req, res) => {
  const vehicle = await createVehicle(req.validated.body);
  return sendSuccess(res, { status: 201, message: 'Vehicle created successfully.', data: { vehicle } });
});

export const patchVehicle = asyncHandler(async (req, res) => {
  const vehicle = await updateVehicle(req.validated.params.id, req.validated.body);
  return sendSuccess(res, { message: 'Vehicle updated successfully.', data: { vehicle } });
});

export const removeVehicle = asyncHandler(async (req, res) => {
  const vehicle = await deleteVehicle(req.validated.params.id);
  return sendSuccess(res, { message: 'Vehicle retired successfully.', data: { vehicle } });
});

export const getVehicleCosts = asyncHandler(async (req, res) => {
  const summary = await getVehicleCostSummary(req.validated.params.id);
  return sendSuccess(res, { message: 'Vehicle cost summary retrieved successfully.', data: summary });
});
