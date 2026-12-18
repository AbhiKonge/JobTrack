import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { getCookieOptions } from '../src/config/auth.js';
import User from '../src/models/User.js';

const testEnvPath = fileURLToPath(new URL('../.env.test', import.meta.url));
const testEnv = dotenv.config({ path: testEnvPath, override: true });
if (testEnv.error) {
  throw new Error('Could not load backend/.env.test. Create it and set MONGODB_TEST_URI.');
}

const testUri = process.env.MONGODB_TEST_URI;
if (!testUri) {
  throw new Error('Set MONGODB_TEST_URI to a dedicated MongoDB test database before running backend tests.');
}
const databaseName = decodeURIComponent(new URL(testUri).pathname.slice(1));
if (!/(?:^|[_-])test(?:$|[_-])/i.test(databaseName)) {
  throw new Error('MONGODB_TEST_URI must use a database name containing "test".');
}

process.env.JWT_SECRET = 'jobtrack-auth-integration-test-secret-only';
process.env.JWT_TTL_SECONDS = '3600';
process.env.AUTH_COOKIE_SAME_SITE = 'lax';
process.env.CORS_ORIGIN = 'http://localhost:5173';

const { default: app } = await import('../src/app.js');
let server;
let baseUrl;
const createdUserIds = [];

function identity() {
  const suffix = randomUUID().replaceAll('-', '');
  return {
    name: '  Auth Test User  ',
    email: `Auth-${suffix}@example.test`,
    password: 'correct-horse-42',
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  return { response, payload };
}

function cookieFrom(response) {
  return (response.headers.get('set-cookie') || '').split(';')[0];
}

async function registerUser(user = identity()) {
  const result = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(user),
  });
  if (result.payload.user?.id) createdUserIds.push(result.payload.user.id);
  return { ...result, userInput: user };
}

before(async () => {
  await mongoose.connect(testUri);
  await User.init();
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (createdUserIds.length > 0) {
    await User.deleteMany({ _id: { $in: createdUserIds } });
  }
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await mongoose.disconnect();
});

test('registration normalizes email, stores a bcrypt hash, and rejects duplicates', async () => {
  const { response, payload, userInput } = await registerUser();
  assert.equal(response.status, 201);
  assert.deepEqual(payload.user, {
    id: payload.user.id,
    name: 'Auth Test User',
    email: userInput.email.trim().toLowerCase(),
  });
  assert.equal('passwordHash' in payload.user, false);
  assert.equal('password' in payload.user, false);

  const setCookie = response.headers.get('set-cookie') || '';
  assert.match(setCookie, /^jobtrack_token=/);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  assert.match(setCookie, /Path=\/api(?:;|$)/i);
  assert.match(setCookie, /Max-Age=3600/i);

  const storedUser = await User.findById(payload.user.id).select('+passwordHash');
  assert.equal(storedUser.email, userInput.email.trim().toLowerCase());
  assert.notEqual(storedUser.passwordHash, userInput.password);
  assert.equal(await bcrypt.compare(userInput.password, storedUser.passwordHash), true);

  const duplicate = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ ...userInput, email: ` ${userInput.email.toUpperCase()} ` }),
  });
  assert.equal(duplicate.response.status, 409);
});

test('login sets an auth cookie and /me returns only the authenticated user', async () => {
  const { userInput } = await registerUser();
  const loginResult = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: userInput.email, password: userInput.password }),
  });
  assert.equal(loginResult.response.status, 200);
  const cookie = cookieFrom(loginResult.response);
  assert.match(cookie, /^jobtrack_token=/);
  assert.equal('passwordHash' in loginResult.payload.user, false);

  const meResult = await request('/api/auth/me', { headers: { Cookie: cookie } });
  assert.equal(meResult.response.status, 200);
  assert.deepEqual(meResult.payload.user, loginResult.payload.user);

  const invalidPassword = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: userInput.email, password: 'wrong-password' }),
  });
  assert.equal(invalidPassword.response.status, 401);
  assert.equal(invalidPassword.payload.message, 'Invalid email or password.');

  const unknownEmail = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'nobody@example.test', password: userInput.password }),
  });
  assert.equal(unknownEmail.response.status, 401);
  assert.equal(unknownEmail.payload.message, invalidPassword.payload.message);
});

test('registration and login reject invalid input', async () => {
  const invalidRegistration = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: ' ', email: 'bad-email', password: 'short' }),
  });
  assert.equal(invalidRegistration.response.status, 400);
  assert.ok(invalidRegistration.payload.details.email);
  assert.ok(invalidRegistration.payload.details.name);
  assert.ok(invalidRegistration.payload.details.password);

  const invalidLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'bad-email', password: '' }),
  });
  assert.equal(invalidLogin.response.status, 400);

  const unsupportedField = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'person@example.test', password: 'valid-pass-123', admin: true }),
  });
  assert.equal(unsupportedField.response.status, 400);
});

test('/me requires a valid cookie and logout expires the cookie', async () => {
  const missing = await request('/api/auth/me');
  assert.equal(missing.response.status, 401);

  const invalid = await request('/api/auth/me', {
    headers: { Cookie: 'jobtrack_token=not-a-valid-jwt' },
  });
  assert.equal(invalid.response.status, 401);

  const logout = await request('/api/auth/logout', { method: 'POST' });
  assert.equal(logout.response.status, 200);
  const setCookie = logout.response.headers.get('set-cookie') || '';
  assert.match(setCookie, /^jobtrack_token=/);
  const expires = setCookie.match(/Expires=([^;]+)/i);
  assert.ok(expires, 'logout should set an Expires attribute');
  assert.ok(new Date(expires[1]).getTime() < Date.now(), 'logout should expire the cookie in the past');
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  assert.match(setCookie, /Path=\/api(?:;|$)/i);
});

test('CORS allows the configured frontend origin with credentials', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
});

test('auth cookies are Secure for production and cross-site SameSite settings', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalSameSite = process.env.AUTH_COOKIE_SAME_SITE;
  try {
    process.env.NODE_ENV = 'production';
    process.env.AUTH_COOKIE_SAME_SITE = 'lax';
    assert.equal(getCookieOptions().secure, true);

    process.env.NODE_ENV = 'test';
    process.env.AUTH_COOKIE_SAME_SITE = 'none';
    assert.equal(getCookieOptions().secure, true);
  } finally {
    if (originalNodeEnv == null) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
    if (originalSameSite == null) delete process.env.AUTH_COOKIE_SAME_SITE;
    else process.env.AUTH_COOKIE_SAME_SITE = originalSameSite;
  }
});

test('state-changing requests reject untrusted origins', async () => {
  const untrustedRegistration = await request('/api/auth/register', {
    method: 'POST',
    headers: {
      Origin: 'https://attacker.example',
    },
    body: JSON.stringify(identity()),
  });

  assert.equal(untrustedRegistration.response.status, 403);
  assert.equal(
    untrustedRegistration.payload.message,
    'Request origin is not allowed.',
  );

  const untrustedDelete = await request('/api/applications/507f1f77bcf86cd799439011', {
    method: 'DELETE',
    headers: {
      Origin: 'https://attacker.example',
    },
  });

  assert.equal(untrustedDelete.response.status, 403);
});

test('trusted origins and requests without Origin pass origin validation', async () => {
  const trustedRegistration = await request('/api/auth/register', {
    method: 'POST',
    headers: {
      Origin: 'http://localhost:5173',
    },
    body: JSON.stringify(identity()),
  });

  assert.equal(trustedRegistration.response.status, 201);
  createdUserIds.push(trustedRegistration.payload.user.id);

  const trustedProtectedRequest = await request('/api/applications', {
    method: 'POST',
    headers: {
      Origin: 'http://localhost:5173',
    },
    body: JSON.stringify({}),
  });

  // Trusted origin passes CSRF validation; authentication is still required.
  assert.equal(trustedProtectedRequest.response.status, 401);

  const noOriginRequest = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({}),
  });

  // Non-browser clients without Origin pass this check but still need authentication.
  assert.equal(noOriginRequest.response.status, 401);
});

test('all application, activity, and interview routes require authentication', async () => {
  const protectedRoutes = [
    { path: '/api/applications', method: 'GET' },
    { path: '/api/applications', method: 'POST' },
    { path: '/api/activities', method: 'GET' },
    { path: '/api/interviews', method: 'GET' },
    { path: '/api/interviews', method: 'POST' },
  ];

  for (const route of protectedRoutes) {
    const { response, payload } = await request(route.path, {
      method: route.method,
      ...(route.method === 'POST'
        ? { body: JSON.stringify({}) }
        : {}),
    });

    assert.equal(
      response.status,
      401,
      `${route.method} ${route.path} should require authentication`,
    );

    assert.ok(payload.message);
  }
});