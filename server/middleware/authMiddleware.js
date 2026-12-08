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

export function requireAuth(jwtSecret) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        ok: false,
        error: 'Authentication token is missing.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        ok: false,
        error: 'Authentication token is missing.',
      });
    }

    try {
      const payload = verifyAuthToken(token, { jwtSecret });
      req.auth = payload;
      return next();
    } catch (err) {
      if (err instanceof JwtConfigError) {
        return res.status(503).json({
          ok: false,
          error: 'Authentication service is not configured. Please contact support.',
        });
      }
      return res.status(401).json({
        ok: false,
        error: 'Session expired or invalid. Please sign in again.',
      });
    }
  };
}
