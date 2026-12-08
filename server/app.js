import crypto from 'node:crypto';
import express from 'express';
import { createAuthRateLimiter, securityHeaders } from './middleware/authMiddleware.js';
import { createAuthRouter } from './routes/auth.js';

export function createApp({
  db,
  jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  enableRateLimit = true,
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '16kb' }));

  const rateLimiter = enableRateLimit ? createAuthRateLimiter() : null;
  app.use('/api/auth', createAuthRouter({ db, jwtSecret, rateLimiter }));

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        ok: false,
        error: 'Malformed JSON request payload.',
      });
    }
    return res.status(500).json({
      ok: false,
      error: 'Internal server error.',
    });
  });

  return app;
}

