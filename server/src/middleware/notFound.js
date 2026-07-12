import { sendError } from '../utils/response.js';

export default function notFoundMiddleware(req, res, next) {
  return sendError(res, {
    status: 404,
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
    errors: [`Route ${req.originalUrl} does not exist.`]
  });
}
