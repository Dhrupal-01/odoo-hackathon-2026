import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { getAnalyticsCSV, getFleetAnalytics } from '../services/analyticsService.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await getFleetAnalytics();
  return sendSuccess(res, { message: 'Analytics retrieved successfully.', data: analytics });
});

export const exportCSV = asyncHandler(async (req, res) => {
  const csv = await getAnalyticsCSV();
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=transitops_report.csv');
  return res.send(csv);
});
