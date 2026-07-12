import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { getDashboardAlerts, getDashboardSummary, getRecentActivity } from '../services/dashboardService.js';

export const getSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.validated.query);

  return sendSuccess(res, {
    message: 'Dashboard summary retrieved successfully.',
    data: summary
  });
});

export const getAlerts = asyncHandler(async (req, res) => {
  const alerts = await getDashboardAlerts(req.validated.query);

  return sendSuccess(res, {
    message: 'Dashboard alerts retrieved successfully.',
    data: alerts
  });
});

export const getActivity = asyncHandler(async (req, res) => {
  const activity = await getRecentActivity();

  return sendSuccess(res, {
    message: 'Recent activity retrieved successfully.',
    data: { records: activity }
  });
});
