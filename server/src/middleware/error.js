import { Prisma } from '@prisma/client';
import { sendError } from '../utils/response.js';
import config from '../config/env.js';
import AppError from '../errors/AppError.js';

export default function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const isProduction = config.NODE_ENV === 'production';
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      status = 409;
      message = 'A unique field value already exists.';
      errors = [{ message: 'Duplicate unique field value.' }];
    } else if (err.code === 'P2025') {
      status = 404;
      message = 'Requested resource was not found.';
      errors = [{ message: 'Resource not found.' }];
    } else {
      status = 400;
      message = 'Database request could not be completed.';
      errors = [{ message: 'Database request failed.' }];
    }
  } else if (!(err instanceof AppError)) {
    errors = errors.length > 0 ? errors : [{ message }];
  }

  // Log error locally
  console.error(`[Error Handler] ${req.method} ${req.originalUrl} - Status ${status}:`, err);

  if (errors.length === 0) {
    errors = [{ message }];
  }

  if (!isProduction && err.stack) {
    errors = errors.map(issue => ({
      ...issue,
      stack: err.stack
    }));
  }

  if (isProduction && status === 500) {
    message = 'Internal Server Error';
    errors = [{ message: 'An unexpected system error occurred.' }];
  }

  return sendError(res, {
    status,
    message,
    errors
  });
}
