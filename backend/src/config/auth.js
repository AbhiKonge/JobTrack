export const AUTH_COOKIE_NAME = 'jobtrack_token';
const defaultTokenTtlSeconds = 24 * 60 * 60;

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
  }
  return secret;
}

export function getTokenTtlSeconds() {
  const configuredValue = process.env.JWT_TTL_SECONDS;
  const ttl = configuredValue == null || configuredValue === ''
    ? defaultTokenTtlSeconds
    : Number(configuredValue);
  if (!Number.isSafeInteger(ttl) || ttl < 60 || ttl > 30 * 24 * 60 * 60) {
    throw new Error('JWT_TTL_SECONDS must be an integer between 60 and 2592000.');
  }
  return ttl;
}

export function getCookieOptions() {
  const sameSite = (process.env.AUTH_COOKIE_SAME_SITE || 'lax').toLowerCase();
  if (!['lax', 'strict', 'none'].includes(sameSite)) {
    throw new Error('AUTH_COOKIE_SAME_SITE must be lax, strict, or none.');
  }
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' || sameSite === 'none',
    sameSite,
    path: '/api/auth',
    maxAge: getTokenTtlSeconds() * 1000,
  };
}

export function getClearCookieOptions() {
  const { maxAge: _maxAge, ...options } = getCookieOptions();
  return options;
}

export function getCorsOptions() {
  const configuredOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  let origin;
  try {
    const parsedOrigin = new URL(configuredOrigin);
    if (!['http:', 'https:'].includes(parsedOrigin.protocol) ||
        parsedOrigin.pathname !== '/' || parsedOrigin.search || parsedOrigin.hash) {
      throw new Error();
    }
    origin = parsedOrigin.origin;
  } catch {
    throw new Error('CORS_ORIGIN must be a valid HTTP or HTTPS origin.');
  }
  return { origin, credentials: true };
}

export function assertAuthConfiguration() {
  getJwtSecret();
  getCookieOptions();
  getCorsOptions();
}
