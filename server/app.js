import express from 'express';
import { createAuthRateLimiter, securityHeaders } from './middleware/authMiddleware.js';
import { createAuthRouter } from './routes/auth.js';
import { createEmailService } from './services/emailService.js';

export function createApp({
  db,
  jwtSecret,
  jwtExpiresIn,
  resetTokenExpiresIn,
  appBaseUrl,
  emailService = null,
  enableRateLimit = true,
  passwordResetRateLimitMax = 10,
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '16kb' }));

  const rateLimiter = enableRateLimit ? createAuthRateLimiter() : null;
  const resetRateLimiter = enableRateLimit
    ? createAuthRateLimiter({
        windowMs: 15 * 60 * 1000,
        maxRequests: passwordResetRateLimitMax,
      })
    : null;
  const activeEmailService = emailService || createEmailService(process.env);

  app.use(
    '/api/auth',
    createAuthRouter({
      db,
      jwtSecret,
      jwtExpiresIn,
      resetTokenExpiresIn,
      appBaseUrl,
      emailService: activeEmailService,
      rateLimiter,
      resetRateLimiter,
    })
  );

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
