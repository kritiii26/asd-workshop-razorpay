/**
 * Global Error Handling Middleware
 * (Module 7 & 8: Express Error Handling & Middleware Chaining)
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${err.name || 'Server Error'}:`, err.message || err);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'production' ? null : err.toString(),
  });
};

module.exports = errorHandler;
