import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { getFleetReport, getVehicleReport } from '../services/reportService.js';

export const getFleetReportController = asyncHandler(async (req, res) => {
  const report = await getFleetReport();
  return sendSuccess(res, { message: 'Fleet report retrieved successfully.', data: report });
});

export const getVehicleReportController = asyncHandler(async (req, res) => {
  const report = await getVehicleReport(req.validated.params.id);
  return sendSuccess(res, { message: 'Vehicle report retrieved successfully.', data: report });
});
