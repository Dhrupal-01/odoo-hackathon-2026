import AppError from '../errors/AppError.js';

export default function authorize(...allowedRoles) {
  return function authorizationMiddleware(req, res, next) {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You are not authorized to access this resource.', 403));
    }

    return next();
  };
}
