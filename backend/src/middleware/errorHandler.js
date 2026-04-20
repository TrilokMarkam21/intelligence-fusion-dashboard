import { env } from '../config/env.js';

export const notFound = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, _req, res, _next) => {
  if (error.name === 'ZodError') {
    res.status(400).json({
      message: 'Validation failed',
      details: error.errors.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }))
    });
    return;
  }

  const statusCode = error.statusCode || error.status || 500;

  if (statusCode >= 500) {
    console.error('[api:error]', error);
  }

  res.status(statusCode).json({
    message: error.message || 'Internal server error',
    details: error.details,
    stack: env.nodeEnv === 'development' ? error.stack : undefined
  });
};
