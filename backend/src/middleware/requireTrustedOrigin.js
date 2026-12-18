import { getCorsOptions } from '../config/auth.js';

const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function requireTrustedOrigin(request, response, next) {
  if (!unsafeMethods.has(request.method)) {
    return next();
  }

  const requestOrigin = request.get('Origin');

  // Allow non-browser clients that do not send an Origin header.
  if (!requestOrigin) {
    return next();
  }

  const trustedOrigin = getCorsOptions().origin;

  if (requestOrigin !== trustedOrigin) {
    return response.status(403).json({
      message: 'Request origin is not allowed.',
    });
  }

  return next();
}