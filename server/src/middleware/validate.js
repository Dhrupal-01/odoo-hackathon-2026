import AppError from '../errors/AppError.js';

function formatZodIssues(issues) {
  return issues.map(issue => ({
    field: issue.path.join('.') || 'request',
    message: issue.message
  }));
}

export default function validateRequest(schema) {
  return function validationMiddleware(req, res, next) {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    if (!result.success) {
      return next(new AppError('Validation failed.', 400, formatZodIssues(result.error.issues)));
    }

    req.validated = result.data;
    return next();
  };
}
