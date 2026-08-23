/**
 * Global error handling middleware
 * Returns structured JSON responses and gracefully handles Mongoose ValidationError,
 * CastError, DuplicateKeyError, and general server exceptions.
 */
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = [];

  // Mongoose Schema Validation Error (Task 5 requirement)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Schema Validation Failed';
    errors = Object.values(err.errors).map((val) => val.message);
  }

  // Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid format for resource identifier: ${err.value}`;
    errors = [`Field '${err.path}' must be a valid ObjectId`];
  }

  // Mongoose Duplicate Key Error (E11000)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue ? err.keyValue[field] : '';
    message = `Duplicate field value: '${value}' for '${field}'. Please use another value.`;
    errors = [`${field} already exists`];
  }

  // JSON Web Token Error
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authorization token';
  }

  // Token Expired Error
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authorization token has expired. Please log in again.';
  }

  console.error(`[Error Handler] [${statusCode}] ${message}`, errors.length ? errors : (err.stack || ''));

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: errors.length > 0 ? errors : undefined,
    ...(process.env.NODE_ENV === 'development' && statusCode === 500 ? { stack: err.stack } : {})
  });
};

export default errorHandler;
