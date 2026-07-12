import { getApiHealthStatus, getDatabaseHealthStatus, getDatabaseSystemChecks } from '../services/healthService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import config from '../config/env.js';

/**
 * Endpoint: GET /api/health
 */
export function checkApiHealth(req, res) {
  try {
    const diagnostic = getApiHealthStatus();
    return sendSuccess(res, {
      status: 200,
      message: 'API is running successfully',
      data: diagnostic
    });
  } catch (error) {
    return sendError(res, {
      status: 500,
      message: 'Failed to retrieve API diagnostic details',
      errors: [error.message]
    });
  }
}

/**
 * Endpoint: GET /api/health/database
 */
export async function checkDatabaseHealth(req, res) {
  try {
    const dbStatus = await getDatabaseHealthStatus();
    return sendSuccess(res, {
      status: 200,
      message: 'Database is connected and healthy',
      data: dbStatus
    });
  } catch (error) {
    // 503 Service Unavailable is standard when backend dependencies fail
    return sendError(res, {
      status: 503,
      message: 'Database connection verification failed',
      errors: [error.message]
    });
  }
}

/**
 * Endpoint: GET /api/health/database/records
 * Restricted to non-production environments
 */
export async function checkDatabaseRecords(req, res) {
  try {
    if (config.NODE_ENV === 'production') {
      return sendError(res, {
        status: 403,
        message: 'Forbidden. Diagnostic details unavailable in production environment.',
        errors: ['Unauthorized resource access.']
      });
    }

    const records = await getDatabaseSystemChecks();
    return sendSuccess(res, {
      status: 200,
      message: 'Database system checks retrieved',
      data: { records }
    });
  } catch (error) {
    return sendError(res, {
      status: 500,
      message: 'Failed to retrieve system check records',
      errors: [error.message]
    });
  }
}
