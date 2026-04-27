/**
 * Global error handling middleware.
 * Catches all unhandled errors from route handlers and
 * returns a consistent JSON error shape.
 */
function errorHandler(err, req, res, next) {
  const isPermissionError =
    err.message &&
    (err.message.toLowerCase().includes('permission') ||
      err.message.toLowerCase().includes('access denied') ||
      err.code === 'EACCES');

  const status = isPermissionError ? 403 : 500;

  console.error(`[netpulse] Error on ${req.method} ${req.path}:`, err.message);

  res.status(status).json({
    error: true,
    status: 'fail',
    message: isPermissionError
      ? 'Permission denied. Try running netpulse with elevated privileges.'
      : err.message || 'An unexpected error occurred.',
    path: req.path,
    timestamp: new Date().toISOString(),
  });
}

/**
 * 404 handler for unmatched routes.
 */
function notFound(req, res) {
  res.status(404).json({
    error: true,
    status: 'fail',
    message: `Route not found: ${req.method} ${req.path}`,
    timestamp: new Date().toISOString(),
  });
}

export { errorHandler, notFound };
