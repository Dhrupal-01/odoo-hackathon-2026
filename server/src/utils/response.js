/**
 * Sends a standardized success API response
 */
export function sendSuccess(res, { status = 200, message = 'Success', data = {}, meta = {} } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
    meta
  });
}

/**
 * Sends a standardized error API response
 */
export function sendError(res, { status = 500, message = 'Internal Server Error', errors = [] } = {}) {
  // Ensure errors is always an array of objects/messages
  const formattedErrors = Array.isArray(errors) 
    ? errors.map(err => typeof err === 'string' ? { message: err } : err)
    : [{ message: String(errors) }];

  return res.status(status).json({
    success: false,
    message,
    errors: formattedErrors
  });
}
