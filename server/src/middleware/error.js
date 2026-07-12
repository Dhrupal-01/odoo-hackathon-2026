import { sendError } from '../utils/response.js';
import config from '../config/env.js';

export default function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const isProduction = config.NODE_ENV === 'production';
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log error locally
  console.error(`[Error Handler] ${req.method} ${req.originalUrl} - Status ${status}:`, err);

  const errors = [];
  if (!isProduction) {
    errors.push({
      message: err.message,
      stack: err.stack
    });
  } else {
    errors.push({
      message: status === 500 ? 'An unexpected system error occurred.' : message
    });
  }

  return sendError(res, {
    status,
    message: isProduction && status === 500 ? 'Internal Server Error' : message,
    errors
  });
}
