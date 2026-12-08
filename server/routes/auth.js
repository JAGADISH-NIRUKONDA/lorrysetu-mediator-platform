import express from 'express';
import bcrypt from 'bcryptjs';
import {
  USER_STATUS,
  classifyDatabaseError,
  createUser,
  findUserByEmail,
  findUserById,
  findUserByIdentifier,
  findUserByMobile,
  toSafeUser,
} from '../db.js';
import {
  validateLoginInput,
  validateRegistrationInput,
} from '../../src/utils/authValidation.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  JwtConfigError,
  JwtSigningError,
  generateAuthToken,
  resolveJwtConfig,
} from '../utils/jwt.js';

const BCRYPT_ROUNDS = 10;

export function createAuthRouter({
  db,
  jwtSecret,
  jwtExpiresIn,
  rateLimiter = null,
}) {
  const router = express.Router();
  const limit = rateLimiter || ((_req, _res, next) => next());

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
          error: 'Authentication service is temporarily unavailable due to server configuration.',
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
          error: 'Invalid email address or password.',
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
          error: 'Invalid email address or password.',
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
          error: 'Authentication service is temporarily unavailable due to server configuration.',
        });
      }
      const mapped = classifyDatabaseError(err);
      return res.status(mapped.status).json({
        ok: false,
        error: mapped.error,
      });
    }
  });

  router.get('/me', requireAuth(jwtSecret), (req, res) => {
    try {
      const user = findUserById(db, req.auth?.sub);
      if (!user || (user.status || USER_STATUS.ACTIVE) !== USER_STATUS.ACTIVE) {
        return res.status(401).json({
          ok: false,
          error: 'User account is unauthorized or inactive.',
        });
      }
      return res.status(200).json({
        ok: true,
        user: toSafeUser(user),
      });
    } catch (err) {
      const mapped = classifyDatabaseError(err);
      return res.status(mapped.status).json({
        ok: false,
        error: mapped.error,
      });
    }
  });

  return router;
}
