import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  cancelMaintenance,
  completeMaintenance,
  createMaintenance,
  getMaintenanceById,
  listMaintenance
} from '../services/maintenanceService.js';

export const getMaintenanceRecords = asyncHandler(async (req, res) => {
  const records = await listMaintenance(req.validated.query);
  return sendSuccess(res, { message: 'Maintenance records retrieved successfully.', data: { records } });
});

export const getMaintenanceRecord = asyncHandler(async (req, res) => {
  const record = await getMaintenanceById(req.validated.params.id);
  return sendSuccess(res, { message: 'Maintenance record retrieved successfully.', data: { record } });
});

export const postMaintenance = asyncHandler(async (req, res) => {
  const record = await createMaintenance(req.validated.body, req.user);
  return sendSuccess(res, { status: 201, message: 'Maintenance created successfully.', data: { record } });
});

export const postCompleteMaintenance = asyncHandler(async (req, res) => {
  const record = await completeMaintenance(req.validated.params.id, req.user);
  return sendSuccess(res, { message: 'Maintenance completed successfully.', data: { record } });
});

export const postCancelMaintenance = asyncHandler(async (req, res) => {
  const record = await cancelMaintenance(req.validated.params.id, req.user);
  return sendSuccess(res, { message: 'Maintenance cancelled successfully.', data: { record } });
});
