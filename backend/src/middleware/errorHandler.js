export function notFoundHandler(request, _response, next) {
  const error = new Error(`Route not found: ${request.method} ${request.originalUrl}`);
  error.status = 404;
  next(error);
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    const details = Object.fromEntries(
      Object.entries(error.errors).map(([field, value]) => [field, value.message]),
    );
    return response.status(400).json({ message: 'Application validation failed.', details });
  }
  if (error.name === 'CastError') {
    return response.status(400).json({ message: 'A supplied value has an invalid format.' });
  }
  if (error.code === 11000) {
    return response.status(409).json({ message: 'A record with these values already exists.' });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  const message = status >= 500 ? 'An unexpected server error occurred.' : error.message;
  return response.status(status).json({ message });
}
