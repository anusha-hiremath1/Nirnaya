import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ensureDBConnected, getDBStatus, isDBConnected } from '../config/db.js';

// Fallback in-memory secret if JWT_SECRET is not set during local testing
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');
let warnedMissingSecret = false;

export const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== '') {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production' && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn('[Auth] WARNING: JWT_SECRET is not set in production; using ephemeral runtime secret.');
  }
  return EPHEMERAL_SECRET;
};

export const signAuthToken = (userId) => {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });
};

export const parseCookies = (cookieHeader = '') => {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((part) => {
    const [rawName, ...rest] = part.split('=');
    if (!rawName) return;
    const name = rawName.trim();
    const val = decodeURIComponent(rest.join('=').trim() || '');
    if (name) cookies[name] = val;
  });
  return cookies;
};

const buildDbUnavailablePayload = () => {
  const status = getDBStatus();
  const message = status.configured
    ? `MongoDB connection unavailable (${status.lastError || 'check Atlas network access and credentials'}).`
    : 'MongoDB database is not connected. Please add MONGODB_URI in AI Studio Secrets or .env.';
  return {
    success: false,
    code: 'DB_UNAVAILABLE',
    dbConfigured: status.configured,
    message,
  };
};

export const requireDB = async (req, res, next) => {
  if (!isDBConnected()) {
    await ensureDBConnected();
  }
  if (!isDBConnected()) {
    return res.status(503).json(buildDbUnavailablePayload());
  }
  next();
};

export const protect = async (req, res, next) => {
  if (!isDBConnected()) {
    await ensureDBConnected();
  }
  if (!isDBConnected()) {
    return res.status(503).json(buildDbUnavailablePayload());
  }

  let token = null;
  let usedCookieAuth = false;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.headers.cookie) {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.nirnaya_token) {
      token = cookies.nirnaya_token;
      usedCookieAuth = true;
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in.',
    });
  }

  // CSRF defense for cookie-authenticated state-changing requests
  if (usedCookieAuth && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host && !hasCustomHeader) {
          return res.status(403).json({ success: false, message: 'Invalid request origin.' });
        }
      } catch {
        return res.status(403).json({ success: false, message: 'Invalid request origin.' });
      }
    }
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User account no longer exists.' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid token. Please sign in again.',
    });
  }
};
