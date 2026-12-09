import jwt from 'jsonwebtoken';
import { getDashboardRole } from '../../src/utils/authValidation.js';

export const DEFAULT_JWT_EXPIRES_IN = '24h';

const VALID_DURATION_REGEX = /^\d+(ms|s|m|h|d|w|y)?$/i;

export class JwtConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'JwtConfigError';
    this.code = 'JWT_CONFIG_ERROR';
  }
}

export class JwtSigningError extends Error {
  constructor(message) {
    super(message);
    this.name = 'JwtSigningError';
    this.code = 'JWT_SIGNING_ERROR';
  }
}

/**
 * Resolves JWT signing secret and expiration from explicit overrides or environment variables.
 * Never returns a hardcoded fallback signing secret.
 */
export function resolveJwtConfig(overrides = {}, env = process.env) {
  const rawSecret =
    overrides.jwtSecret !== undefined ? overrides.jwtSecret : env?.JWT_SECRET;
  const secret =
    typeof rawSecret === 'string' && rawSecret.trim().length > 0
      ? rawSecret.trim()
      : null;

  const rawExpiresIn =
    overrides.jwtExpiresIn !== undefined
      ? overrides.jwtExpiresIn
      : env?.JWT_EXPIRES_IN;

  let expiresIn = DEFAULT_JWT_EXPIRES_IN;
  let expiresInValid = true;

  if (rawExpiresIn !== undefined && rawExpiresIn !== null && String(rawExpiresIn).trim() !== '') {
    if (typeof rawExpiresIn === 'number') {
      expiresInValid = Number.isFinite(rawExpiresIn) && rawExpiresIn > 0;
      expiresIn = rawExpiresIn;
    } else {
      const trimmed = String(rawExpiresIn).trim();
      expiresInValid = VALID_DURATION_REGEX.test(trimmed);
      expiresIn = /^\d+$/.test(trimmed) ? Number(trimmed) : trimmed;
    }
  }

  return {
    secret,
    expiresIn,
    expiresInValid,
  };
}

/**
 * Builds minimal, strictly server-authorized JWT claims from a database user row.
 * Never includes password hashes or client-supplied role/user ID overrides.
 */
export function buildJwtClaims(user) {
  if (!user || !user.id || !user.role) {
    throw new JwtSigningError('Authenticated user record is incomplete for token generation.');
  }

  const dashboardRole = user.dashboard_role || getDashboardRole(user.role);

  return {
    sub: String(user.id),
    role: String(user.role),
    dashboardRole: String(dashboardRole),
  };
}

/**
 * Signs a JWT token with HS256 after successful credential verification.
 */
export function generateAuthToken(user, options = {}, env = process.env) {
  const config = resolveJwtConfig(options, env);

  if (!config.secret) {
    throw new JwtConfigError('JWT signing secret is not configured.');
  }
  if (!config.expiresInValid) {
    throw new JwtConfigError('JWT expiration configuration is invalid.');
  }

  const claims = buildJwtClaims(user);

  try {
    return jwt.sign(claims, config.secret, {
      algorithm: 'HS256',
      expiresIn: config.expiresIn,
    });
  } catch {
    throw new JwtSigningError('Unable to generate authentication token.');
  }
}

/**
 * Verifies a Bearer JWT token against the configured secret.
 * Rejects unsigned ("none") algorithms and incomplete payloads.
 */
export function verifyAuthToken(token, options = {}, env = process.env) {
  const config = resolveJwtConfig(options, env);
  if (!config.secret) {
    throw new JwtConfigError('JWT signing secret is not configured.');
  }

  const rawToken = typeof token === 'string' ? token.trim() : '';
  if (!rawToken || rawToken.split('.').length !== 3) {
    const malformedErr = new Error('Malformed authentication token.');
    malformedErr.name = 'JsonWebTokenError';
    throw malformedErr;
  }

  const payload = jwt.verify(rawToken, config.secret, {
    algorithms: ['HS256'],
  });

  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    !payload.sub.trim() ||
    typeof payload.role !== 'string' ||
    !payload.role.trim()
  ) {
    const claimsErr = new Error('Invalid token claims.');
    claimsErr.name = 'JsonWebTokenError';
    throw claimsErr;
  }

  return payload;
}
