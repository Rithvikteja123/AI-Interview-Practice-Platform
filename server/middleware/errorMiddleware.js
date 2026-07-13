/**
 * 404 handler — catches requests to undefined routes.
 * Must be mounted AFTER all valid route handlers.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found — ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Centralized error handler.
 *
 * Every error thrown inside a controller (via next(error))
 * lands here. We normalize the response shape so the client
 * always gets:
 *
 *   { success: false, message: "...", stack?: "..." }
 *
 * Stack traces are only included in development.
 */
const errorHandler = (err, req, res, next) => {
  // If the response status is still 200, the error was unexpected — use 500
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // ── Mongoose bad ObjectId ─────────────────────────
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Resource not found — invalid ID format';
  }

  // ── Mongoose duplicate key ────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue).join(', ');
    message = `Duplicate value for field: ${field}`;
  }

  // ── Mongoose validation error ─────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('. ');
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
