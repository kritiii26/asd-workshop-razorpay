/**
 * Global Error Handling Middleware
 * (Module 7 & 8: Express Error Handling & Middleware Chaining)
 */
const errorHandler = (err, req, res, next) => {
  const errorDescription =
    err.error?.description ||
    err.message ||
    (typeof err === 'string' ? err : 'Internal Server Error');

  console.error(`[Error] ${err.name || 'Server Error'}:`, errorDescription);

  const statusCode = err.statusCode || (err.error?.code === 'BAD_REQUEST_ERROR' ? 400 : 500);

  res.status(statusCode).json({
    success: false,
    message: errorDescription,
    error: process.env.NODE_ENV === 'production' ? null : errorDescription,
  });
};

module.exports = errorHandler;
