// @vitest-environment node
import http from 'node:http';
import { PassThrough } from 'node:stream';
import bcrypt from 'bcryptjs';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import {
  createDatabase,
  createPasswordResetToken,
  findUserByEmail,
  hashResetToken,
} from '../db.js';
import { createEmailService } from '../services/emailService.js';

function invokeApp(app, { method = 'GET', url = '/', body = null, headers = {} }) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;

    const payload = body !== null ? JSON.stringify(body) : null;
    req.headers = {
      ...(payload
        ? {
            'content-type': 'application/json',
            'content-length': String(Buffer.byteLength(payload)),
          }
        : {}),
      ...Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
      ),
    };

    if (payload) {
      req.push(payload);
    }
    req.push(null);

    const res = new http.ServerResponse(req);
    const chunks = [];
    res.write = (chunk, encoding, cb) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      if (typeof cb === 'function') cb();
      return true;
    };
    res.end = (chunk, encoding, cb) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      if (typeof cb === 'function') cb();
      const raw = Buffer.concat(chunks).toString('utf8');
      let parsed = null;
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        parsed = raw;
      }
      resolve({ status: res.statusCode, body: parsed });
      return res;
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

function createMockEmailService() {
  const sentMessages = [];
  const emailService = createEmailService({}, {
    isConfigured: () => true,
    getAppBaseUrl: () => 'http://127.0.0.1:5173',
    async sendPasswordResetEmail(payload) {
      sentMessages.push(payload);
      return { delivered: true, provider: 'mock' };
    },
  });
  return { emailService, sentMessages };
}

function extractRawTokenFromResetUrl(resetUrl) {
  const parsed = new URL(resetUrl);
  return parsed.searchParams.get('token');
}

describe('PR #60: Forgot Password & Secure Password Reset API', () => {
  const openDbs = [];
  const jwtSecret = 'test-reset-flow-jwt-secret-key';

  afterEach(() => {
    while (openDbs.length > 0) {
      try {
        openDbs.pop().close();
      } catch {
        // Ignore already closed DB
      }
    }
  });

  async function seedUser(app, email = 'owner@fleet.in', password = 'OldPassword@1') {
    const res = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Raju Fleet',
        email,
        mobile: '9848012345',
        password,
        confirmPassword: password,
        role: 'truck_owner',
      },
    });
    expect(res.status).toBe(201);
    return res.body.user;
  }

  it('never pretends email was sent when email provider is unconfigured and rejects invalid emails', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const unconfiguredEmail = createEmailService({});
    const app = createApp({
      db,
      jwtSecret,
      emailService: unconfiguredEmail,
      enableRateLimit: false,
    });

    await seedUser(app);

    const invalidRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'not-an-email' },
    });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.fieldErrors.email).toBeDefined();

    const unconfiguredExisting = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'owner@fleet.in' },
    });
    const unconfiguredUnknown = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'missing@fleet.in' },
    });

    expect(unconfiguredExisting.status).toBe(503);
    expect(unconfiguredExisting.body.emailConfigured).toBe(false);
    expect(unconfiguredUnknown.status).toBe(503);
    expect(unconfiguredUnknown.body.emailConfigured).toBe(false);
    expect(
      db.prepare('SELECT COUNT(*) AS count FROM password_reset_tokens').get().count
    ).toBe(0);
  });

  it('stores only hashed reset tokens in SQLite, hides tokens from response, and prevents email enumeration', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const { emailService, sentMessages } = createMockEmailService();
    const app = createApp({
      db,
      jwtSecret,
      emailService,
      resetTokenExpiresIn: '15m',
      enableRateLimit: false,
    });

    const user = await seedUser(app);

    const validReq = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'OWNER@FLEET.IN' },
    });
    const unknownReq = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'unknown@fleet.in' },
    });

    expect(validReq.status).toBe(200);
    expect(unknownReq.status).toBe(200);
    expect(validReq.body).toEqual(unknownReq.body);
    expect(sentMessages).toHaveLength(1);
    expect(sentMessages[0].to).toBe('owner@fleet.in');
    expect(sentMessages[0].expiresInMinutes).toBe(15);

    const rawToken = extractRawTokenFromResetUrl(sentMessages[0].resetUrl);
    expect(rawToken).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(validReq.body)).not.toContain(rawToken);

    const row = db
      .prepare('SELECT * FROM password_reset_tokens WHERE user_id = ?')
      .get(user.id);
    expect(row).toBeTruthy();
    expect(row.token_hash).toBe(hashResetToken(rawToken));
    expect(row.token_hash).not.toBe(rawToken);
    expect(row.used_at).toBeNull();
    expect(Date.parse(row.expires_at)).toBeGreaterThan(Date.now());
  });

  it('resets password with valid token, hashes with bcrypt, invalidates token reuse, and updates login credentials', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const { emailService, sentMessages } = createMockEmailService();
    const app = createApp({
      db,
      jwtSecret,
      emailService,
      enableRateLimit: false,
    });

    await seedUser(app, 'owner@fleet.in', 'OldPassword@1');

    await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'owner@fleet.in' },
    });

    const rawToken = extractRawTokenFromResetUrl(sentMessages[0].resetUrl);

    // Weak password is rejected without consuming token
    const weakRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/reset-password',
      body: {
        token: rawToken,
        password: 'weak',
        confirmPassword: 'weak',
      },
    });
    expect(weakRes.status).toBe(400);
    expect(weakRes.body.fieldErrors.password).toBeDefined();

    // Valid password reset succeeds
    const resetRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/reset-password',
      body: {
        token: rawToken,
        password: 'NewStrong@2026',
        confirmPassword: 'NewStrong@2026',
      },
    });
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.ok).toBe(true);
    expect(resetRes.body.token).toBeUndefined();

    // Token is marked used and replay attempt fails
    const storedToken = db
      .prepare('SELECT used_at FROM password_reset_tokens WHERE token_hash = ?')
      .get(hashResetToken(rawToken));
    expect(storedToken.used_at).toBeTruthy();

    const replayRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/reset-password',
      body: {
        token: rawToken,
        password: 'AnotherPass@2026',
        confirmPassword: 'AnotherPass@2026',
      },
    });
    expect(replayRes.status).toBe(400);

    // Password in DB is hashed with bcrypt
    const updatedUser = findUserByEmail(db, 'owner@fleet.in');
    expect(updatedUser.password_hash).not.toBe('NewStrong@2026');
    expect(await bcrypt.compare('NewStrong@2026', updatedUser.password_hash)).toBe(true);
    expect(await bcrypt.compare('OldPassword@1', updatedUser.password_hash)).toBe(false);

    // Old password login fails; new password login succeeds
    const oldLogin = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'owner@fleet.in',
        password: 'OldPassword@1',
      },
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'owner@fleet.in',
        password: 'NewStrong@2026',
      },
    });
    expect(newLogin.status).toBe(200);
    expect(newLogin.body.token).toBeTruthy();
  });

  it('rejects expired and invalid tokens and enforces rate limiting', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const { emailService } = createMockEmailService();
    const app = createApp({
      db,
      jwtSecret,
      emailService,
      enableRateLimit: true,
      passwordResetRateLimitMax: 3,
    });

    const user = await seedUser(app, 'limit@fleet.in', 'KeepPass@1');

    // Insert already-expired token directly
    const expiredRaw = 'a'.repeat(64);
    createPasswordResetToken(db, {
      userId: user.id,
      tokenHash: hashResetToken(expiredRaw),
      expiresAt: new Date(Date.now() - 60_000),
    });

    const expiredRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/reset-password',
      body: {
        token: expiredRaw,
        password: 'Updated@2026',
        confirmPassword: 'Updated@2026',
      },
    });
    expect(expiredRes.status).toBe(400);
    expect(expiredRes.body.error).toMatch(/expired/i);

    const invalidTokenRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/reset-password',
      body: {
        token: 'b'.repeat(64),
        password: 'Updated@2026',
        confirmPassword: 'Updated@2026',
      },
    });
    expect(invalidTokenRes.status).toBe(400);

    // Rate limit kicks in after maxRequests (3 allowed, 4th blocked with 429)
    const r3 = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'limit@fleet.in' },
    });
    expect(r3.status).toBe(200);

    const r4 = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/forgot-password',
      body: { email: 'limit@fleet.in' },
    });
    expect(r4.status).toBe(429);
    expect(r4.body.ok).toBe(false);

    // Original password remained intact
    const intactLogin = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'limit@fleet.in',
        password: 'KeepPass@1',
      },
    });
    expect(intactLogin.status).toBe(200);
  });
});
