import { USER_STATUS, findUserById, toSafeUser } from '../db.js';
import { getDashboardRole } from '../../src/utils/authValidation.js';
import { JwtConfigError, verifyAuthToken } from '../utils/jwt.js';

export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  next();
}

export function createAuthRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 40,
} = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const record = hits.get(key);

    if (!record || now - record.windowStart > windowMs) {
      hits.set(key, { count: 1, windowStart: now });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        ok: false,
        error: 'Too many authentication attempts. Please try again in a few minutes.',
      });
    }

    record.count += 1;
    return next();
  };
}

/**
 * Extracts a Bearer token strictly from the HTTP Authorization header.
 * Returns null if missing or malformed.
 */
export function extractBearerToken(req) {
  const authHeader = req?.headers?.authorization;
  if (typeof authHeader !== 'string') return null;

  const match = /^Bearer\s+(\S+)$/i.exec(authHeader.trim());
  if (!match) return null;

  return match[1];
}

/**
 * Reusable JWT verification middleware.
 * Accepts either a raw jwtSecret string or an options object `{ jwtSecret, db }`.
 * Never trusts client-supplied user IDs or roles outside verified JWT claims / DB state.
 */
export function requireAuth(secretOrOptions) {
  const options =
    typeof secretOrOptions === 'string' || secretOrOptions === undefined
      ? { jwtSecret: secretOrOptions }
      : secretOrOptions || {};

  const { jwtSecret, db = null } = options;

  return (req, res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        ok: false,
        error: 'Authentication token is missing or malformed.',
      });
    }

    let payload;
    try {
      payload = verifyAuthToken(token, { jwtSecret });
    } catch (err) {
      if (err instanceof JwtConfigError) {
        return res.status(503).json({
          ok: false,
          error: 'Authentication service is not configured. Please contact support.',
        });
      }
      if (err?.name === 'TokenExpiredError') {
        return res.status(401).json({
          ok: false,
          error: 'Authentication token has expired. Please sign in again.',
        });
      }
      return res.status(401).json({
        ok: false,
        error: 'Invalid authentication token. Please sign in again.',
      });
    }

    if (db) {
      try {
        const dbUser = findUserById(db, payload.sub);
        if (!dbUser) {
          return res.status(401).json({
            ok: false,
            error: 'User account no longer exists or is unauthorized.',
          });
        }
        if ((dbUser.status || USER_STATUS.ACTIVE) !== USER_STATUS.ACTIVE) {
          return res.status(403).json({
            ok: false,
            error: 'This account is suspended and lacks access permission.',
          });
        }

        const safeUser = toSafeUser(dbUser);
        req.auth = {
          sub: safeUser.id,
          userId: safeUser.id,
          role: safeUser.role,
          dashboardRole: safeUser.dashboardRole,
          iat: payload.iat,
          exp: payload.exp,
        };
        req.user = safeUser;
        return next();
      } catch {
        return res.status(503).json({
          ok: false,
          error: 'Unable to verify user session right now.',
        });
      }
    }

    const dashboardRole = payload.dashboardRole || getDashboardRole(payload.role);
    req.auth = {
      sub: payload.sub,
      userId: payload.sub,
      role: payload.role,
      dashboardRole,
      iat: payload.iat,
      exp: payload.exp,
    };
    req.user = {
      id: payload.sub,
      role: payload.role,
      dashboardRole,
    };
    return next();
  };
}

/**
 * Role-based authorization middleware returning 403 Forbidden when an
 * authenticated user lacks one of the required roles or dashboardRoles.
 */
export function requireRole(...allowedRoles) {
  const allowed = new Set(
    allowedRoles.flat().map((r) => String(r || '').trim().toLowerCase()).filter(Boolean)
  );

  return (req, res, next) => {
    if (!req.auth || !req.auth.sub) {
      return res.status(401).json({
        ok: false,
        error: 'Authentication is required.',
      });
    }

    const userRole = String(req.auth.role || '').toLowerCase();
    const dashboardRole = String(req.auth.dashboardRole || '').toLowerCase();

    if (!allowed.has(userRole) && !allowed.has(dashboardRole)) {
      return res.status(403).json({
        ok: false,
        error: 'Forbidden: insufficient permissions for this resource.',
      });
    }

    return next();
  };
}
