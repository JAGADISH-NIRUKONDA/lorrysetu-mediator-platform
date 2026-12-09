import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import {
  USER_STATUS,
  classifyDatabaseError,
  createPasswordResetToken,
  createUser,
  findUserByEmail,
  findUserByIdentifier,
  findUserByMobile,
  hashResetToken,
  resetUserPasswordWithToken,
  toSafeUser,
} from '../db.js';
import {
  validateForgotPasswordInput,
  validateLoginInput,
  validateRegistrationInput,
  validateResetPasswordInput,
} from '../../src/utils/authValidation.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  JwtConfigError,
  JwtSigningError,
  generateAuthToken,
  resolveJwtConfig,
} from '../utils/jwt.js';
import { createEmailService } from '../services/emailService.js';

const BCRYPT_ROUNDS = 10;
const DEFAULT_RESET_TTL_MS = 30 * 60 * 1000;
const DURATION_UNITS_MS = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

function parseResetTtlMs(rawValue, env = process.env) {
  const candidate =
    rawValue !== undefined ? rawValue : env?.RESET_TOKEN_EXPIRES_IN;
  if (candidate === undefined || candidate === null || String(candidate).trim() === '') {
    return DEFAULT_RESET_TTL_MS;
  }
  if (typeof candidate === 'number') {
    return Number.isFinite(candidate) && candidate > 0 ? candidate : null;
  }
  const match = /^(\d+)\s*(ms|s|m|h|d)?$/i.exec(String(candidate).trim());
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const multiplier = DURATION_UNITS_MS[unit];
  if (!multiplier || !Number.isFinite(amount) || amount <= 0) return null;
  return amount * multiplier;
}

export function createAuthRouter({
  db,
  jwtSecret,
  jwtExpiresIn,
  resetTokenExpiresIn,
  appBaseUrl,
  emailService = null,
  rateLimiter = null,
  resetRateLimiter = null,
}) {
  const router = express.Router();
  const limit = rateLimiter || ((_req, _res, next) => next());
  const resetLimit = resetRateLimiter || limit;
  const activeEmailService = emailService || createEmailService(process.env);

  router.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'lorrysetu-auth' });
  });

  router.post('/register', limit, async (req, res) => {
    try {
      const validation = validateRegistrationInput(req.body || {});
      if (!validation.valid) {
        const firstError = Object.values(validation.errors)[0];
        return res.status(400).json({
          ok: false,
          error: firstError || 'Please fix the highlighted fields.',
          fieldErrors: validation.errors,
        });
      }

      const { fullName, email, mobile, role } = validation.normalized;
      const password = String(req.body.password || '');

      const existingEmail = findUserByEmail(db, email);
      if (existingEmail) {
        return res.status(409).json({
          ok: false,
          error: 'An account with this email address is already registered.',
          fieldErrors: {
            email: 'This email address is already registered.',
          },
        });
      }

      const existingMobile = findUserByMobile(db, mobile);
      if (existingMobile) {
        return res.status(409).json({
          ok: false,
          error: 'An account with this mobile number is already registered.',
          fieldErrors: {
            mobile: 'This mobile number is already registered.',
          },
        });
      }

      const jwtConfig = resolveJwtConfig({ jwtSecret, jwtExpiresIn });
      if (!jwtConfig.secret || !jwtConfig.expiresInValid) {
        return res.status(503).json({
          ok: false,
          error:
            'Authentication service is temporarily unavailable due to server configuration.',
        });
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const created = createUser(db, {
        fullName,
        email,
        mobile,
        passwordHash,
        role,
        status: USER_STATUS.ACTIVE,
      });

      const token = generateAuthToken(created, { jwtSecret, jwtExpiresIn });
      return res.status(201).json({
        ok: true,
        message: 'Registration successful! Welcome to LorrySetu.',
        token,
        user: toSafeUser(created),
      });
    } catch (err) {
      if (err instanceof JwtConfigError || err instanceof JwtSigningError) {
        return res.status(503).json({
          ok: false,
          error:
            'Authentication service is temporarily unavailable due to server configuration.',
        });
      }
      const mapped = classifyDatabaseError(err);
      return res.status(mapped.status).json({
        ok: false,
        error: mapped.error,
        fieldErrors: mapped.fieldErrors,
      });
    }
  });

  router.post('/login', limit, async (req, res) => {
    try {
      const validation = validateLoginInput(req.body || {});
      if (!validation.valid) {
        const firstError = Object.values(validation.errors)[0];
        return res.status(400).json({
          ok: false,
          error: firstError || 'Please enter your email/mobile and password.',
          fieldErrors: validation.errors,
        });
      }

      const identifier = req.body.identifier ?? req.body.email;
      const password = req.body.password;
      const user = findUserByIdentifier(db, identifier);

      if (!user) {
        return res.status(401).json({
          ok: false,
          error: 'Invalid email/mobile number or password.',
        });
      }

      if ((user.status || USER_STATUS.ACTIVE) !== USER_STATUS.ACTIVE) {
        return res.status(403).json({
          ok: false,
          error: 'This account is currently suspended. Please contact support.',
        });
      }

      const matches = await bcrypt.compare(String(password), user.password_hash);
      if (!matches) {
        return res.status(401).json({
          ok: false,
          error: 'Invalid email/mobile number or password.',
        });
      }

      // Sign JWT strictly from database user record (never trust client-submitted role/userId)
      const token = generateAuthToken(user, { jwtSecret, jwtExpiresIn });
      return res.status(200).json({
        ok: true,
        message: 'Signed in successfully.',
        token,
        user: toSafeUser(user),
      });
    } catch (err) {
      if (err instanceof JwtConfigError || err instanceof JwtSigningError) {
        return res.status(503).json({
          ok: false,
          error:
            'Authentication service is temporarily unavailable due to server configuration.',
        });
      }
      const mapped = classifyDatabaseError(err);
      return res.status(mapped.status).json({
        ok: false,
        error: mapped.error,
      });
    }
  });

  router.post('/forgot-password', resetLimit, async (req, res) => {
    try {
      const validation = validateForgotPasswordInput(req.body || {});
      if (!validation.valid) {
        const firstError = Object.values(validation.errors)[0];
        return res.status(400).json({
          ok: false,
          error: firstError || 'Please enter a valid email address.',
          fieldErrors: validation.errors,
        });
      }

      if (!activeEmailService || !activeEmailService.isConfigured()) {
        return res.status(503).json({
          ok: false,
          emailConfigured: false,
          error:
            'Password reset email delivery is not configured on this server. Please contact support.',
        });
      }

      const ttlMs = parseResetTtlMs(resetTokenExpiresIn);
      if (!ttlMs) {
        return res.status(503).json({
          ok: false,
          error:
            'Password reset service configuration is invalid. Please contact support.',
        });
      }

      const genericMessage =
        'If an account matches this email address, password reset instructions have been sent.';
      const { email } = validation.normalized;
      const user = findUserByEmail(db, email);

      if (user && (user.status || USER_STATUS.ACTIVE) === USER_STATUS.ACTIVE) {
        const rawToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = hashResetToken(rawToken);
        const now = new Date();
        const expiresAt = new Date(now.getTime() + ttlMs);

        const storedToken = createPasswordResetToken(db, {
          userId: user.id,
          tokenHash,
          expiresAt,
          now,
        });

        const baseUrl = String(
          appBaseUrl || activeEmailService.getAppBaseUrl?.() || 'http://127.0.0.1:5173'
        )
          .trim()
          .replace(/\/+$/, '');
        const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
        const expiresInMinutes = Math.max(1, Math.round(ttlMs / 60000));

        try {
          const delivery = await activeEmailService.sendPasswordResetEmail({
            to: user.email,
            fullName: user.full_name,
            resetUrl,
            expiresInMinutes,
          });
          if (!delivery?.delivered) {
            db.prepare('UPDATE password_reset_tokens SET used_at = ? WHERE id = ?').run(
              new Date().toISOString(),
              storedToken.id
            );
            return res.status(503).json({
              ok: false,
              error:
                'Password reset email delivery is currently unavailable. Please try again later.',
            });
          }
        } catch {
          db.prepare('UPDATE password_reset_tokens SET used_at = ? WHERE id = ?').run(
            new Date().toISOString(),
            storedToken.id
          );
          return res.status(503).json({
            ok: false,
            error:
              'Password reset email delivery failed. Please try again shortly.',
          });
        }
      }

      return res.status(200).json({
        ok: true,
        message: genericMessage,
      });
    } catch (err) {
      const mapped = classifyDatabaseError(err);
      return res.status(mapped.status).json({
        ok: false,
        error: mapped.error,
      });
    }
  });

  router.post('/reset-password', resetLimit, async (req, res) => {
    try {
      const validation = validateResetPasswordInput(req.body || {});
      if (!validation.valid) {
        const firstError = Object.values(validation.errors)[0];
        return res.status(400).json({
          ok: false,
          error: firstError || 'Please fix the highlighted fields.',
          fieldErrors: validation.errors,
        });
      }

      const { token } = validation.normalized;
      const password = String(req.body.password || '');
      const tokenHash = hashResetToken(token);
      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

      const outcome = resetUserPasswordWithToken(db, {
        tokenHash,
        passwordHash,
      });

      if (!outcome.ok) {
        const isExpired = outcome.reason === 'expired';
        const message = isExpired
          ? 'This password reset link has expired. Please request a new one.'
          : 'This password reset link is invalid or has already been used.';
        return res.status(400).json({
          ok: false,
          error: message,
          fieldErrors: {
            token: message,
          },
        });
      }

      return res.status(200).json({
        ok: true,
        message:
          'Your password has been reset successfully. You can now sign in with your new password.',
      });
    } catch (err) {
      const mapped = classifyDatabaseError(err);
      return res.status(mapped.status).json({
        ok: false,
        error: mapped.error,
      });
    }
  });

  router.get('/me', requireAuth({ jwtSecret, db }), (req, res) => {
    if (!req.user) {
      return res.status(401).json({
        ok: false,
        error: 'User account is unauthorized or inactive.',
      });
    }
    return res.status(200).json({
      ok: true,
      user: req.user,
    });
  });

  return router;
}
