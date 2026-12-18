import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {
  AUTH_COOKIE_NAME,
  getClearCookieOptions,
  getCookieOptions,
  getJwtSecret,
  getTokenTtlSeconds,
} from '../config/auth.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordCost = 12;

function invalidInput(response, details) {
  return response.status(400).json({ message: 'Request validation failed.', details });
}

function isPlainObject(value) {
  return value != null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validateAllowedFields(body, fields) {
  if (!isPlainObject(body)) return 'Request body must be a JSON object.';
  if (Object.keys(body).some((field) => !fields.includes(field))) {
    return 'Request contains an unsupported field.';
  }
  return '';
}

function validateCredentials(email, password) {
  const details = {};
  if (!emailPattern.test(email) || email.length > 254) {
    details.email = 'Enter a valid email address.';
  }
  if (typeof password !== 'string' || password.length === 0 || Buffer.byteLength(password, 'utf8') > 72) {
    details.password = 'Password is required and must be no more than 72 UTF-8 bytes.';
  }
  return details;
}

function toPublicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function issueToken(user) {
  return jwt.sign(
    { sub: user._id.toString() },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: getTokenTtlSeconds() },
  );
}

function setAuthCookie(response, user) {
  response.cookie(AUTH_COOKIE_NAME, issueToken(user), getCookieOptions());
}

export async function register(request, response, next) {
  const fieldError = validateAllowedFields(request.body, ['name', 'email', 'password']);
  if (fieldError) return invalidInput(response, { body: fieldError });

  const name = typeof request.body.name === 'string' ? request.body.name.trim() : '';
  const email = normalizeEmail(request.body.email);
  const password = request.body.password;
  const details = validateCredentials(email, password);
  if (!name || name.length > 120) {
    details.name = 'Name is required and must be no longer than 120 characters.';
  }
  if (typeof password === 'string' && Buffer.byteLength(password, 'utf8') < 8) {
    details.password = 'Password must be at least 8 UTF-8 bytes.';
  }
  if (Object.keys(details).length > 0) return invalidInput(response, details);

  try {
    const passwordHash = await bcrypt.hash(password, passwordCost);
    const user = await User.create({ name, email, passwordHash });
    setAuthCookie(response, user);
    return response.status(201).json({ user: toPublicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(error);
  }
}

export async function login(request, response, next) {
  const fieldError = validateAllowedFields(request.body, ['email', 'password']);
  if (fieldError) return invalidInput(response, { body: fieldError });

  const email = normalizeEmail(request.body.email);
  const password = request.body.password;
  const details = validateCredentials(email, password);
  if (Object.keys(details).length > 0) return invalidInput(response, details);

  try {
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ message: 'Invalid email or password.' });
    }
    setAuthCookie(response, user);
    return response.json({ user: toPublicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export function logout(_request, response) {
  response.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  return response.json({ message: 'Logged out.' });
}

export async function me(request, response, next) {
  try {
    const user = await User.findById(request.userId).select('name email');
    if (!user) return response.status(401).json({ message: 'Authentication required.' });
    return response.json({ user: toPublicUser(user) });
  } catch (error) {
    return next(error);
  }
}
