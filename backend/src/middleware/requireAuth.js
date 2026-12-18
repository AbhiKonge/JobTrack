import jwt from 'jsonwebtoken';
import { AUTH_COOKIE_NAME, getJwtSecret } from '../config/auth.js';

export function requireAuth(request, response, next) {
  const token = request.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    return response.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (!payload || typeof payload.sub !== 'string') {
      return response.status(401).json({ message: 'Authentication required.' });
    }
    request.userId = payload.sub;
    return next();
  } catch {
    return response.status(401).json({ message: 'Authentication required.' });
  }
}
