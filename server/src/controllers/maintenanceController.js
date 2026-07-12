import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  completeMaintenanceLog,
  createMaintenanceLog,
  listMaintenanceLogs
} from '../services/maintenanceService.js';

export const getMaintenanceLogs = asyncHandler(async (req, res) => {
  const logs = await listMaintenanceLogs(req.validated.query);
  return sendSuccess(res, { message: 'Maintenance logs retrieved successfully.', data: { logs } });
});

export const postMaintenanceLog = asyncHandler(async (req, res) => {
  const log = await createMaintenanceLog(req.validated.body, req.user);
  return sendSuccess(res, { status: 201, message: 'Maintenance log created successfully.', data: { log } });
});

export const postCompleteMaintenance = asyncHandler(async (req, res) => {
  const log = await completeMaintenanceLog(req.validated.params.id, req.user);
  return sendSuccess(res, { message: 'Maintenance log completed successfully.', data: { log } });
});
