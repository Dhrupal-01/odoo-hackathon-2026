import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { createFuelLog, listFuelLogs } from '../services/fuelLogService.js';

export const getFuelLogs = asyncHandler(async (req, res) => {
  const records = await listFuelLogs(req.validated.query);
  return sendSuccess(res, { message: 'Fuel logs retrieved successfully.', data: { records } });
});

export const postFuelLog = asyncHandler(async (req, res) => {
  const record = await createFuelLog(req.validated.body, req.user);
  return sendSuccess(res, { status: 201, message: 'Fuel log created successfully.', data: { record } });
});
