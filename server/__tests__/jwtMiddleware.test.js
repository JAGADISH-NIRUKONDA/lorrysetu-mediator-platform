// @vitest-environment node
import http from 'node:http';
import { PassThrough } from 'node:stream';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { USER_STATUS, createDatabase, createUser } from '../db.js';
import {
  extractBearerToken,
  requireAuth,
  requireRole,
} from '../middleware/authMiddleware.js';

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

describe('JWT Verification Middleware (requireAuth & requireRole)', () => {
  const openDbs = [];
  const jwtSecret = 'middleware-verification-secret-key';

  afterEach(() => {
    while (openDbs.length > 0) {
      try {
        openDbs.pop().close();
      } catch {
        // Ignore already closed DB
      }
    }
  });

  function setupProtectedTestApp() {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({ db, jwtSecret, enableRateLimit: false });

    app.get('/api/protected/profile', requireAuth({ jwtSecret, db }), (req, res) => {
      res.status(200).json({
        ok: true,
        auth: req.auth,
        user: req.user,
      });
    });

    app.get(
      '/api/protected/mediator-only',
      requireAuth({ jwtSecret, db }),
      requireRole('mediator'),
      (req, res) => {
        res.status(200).json({
          ok: true,
          mediatorId: req.auth.sub,
        });
      }
    );

    const passwordHash = bcrypt.hashSync('Password1', 10);
    const buyer = createUser(db, {
      id: 'USR-CUST-10',
      fullName: 'Buyer User',
      email: 'buyer10@fleet.in',
      mobile: '9848011111',
      passwordHash,
      role: 'customer',
    });
    const mediator = createUser(db, {
      id: 'USR-MED-10',
      fullName: 'Mediator Admin',
      email: 'mediator10@fleet.in',
      mobile: '9848022222',
      passwordHash,
      role: 'mediator',
    });

    return { db, app, buyer, mediator };
  }

  it('extracts Bearer tokens strictly and rejects malformed Authorization headers', () => {
    expect(extractBearerToken({ headers: { authorization: 'Bearer a.b.c' } })).toBe('a.b.c');
    expect(extractBearerToken({ headers: { authorization: 'bearer   x.y.z  ' } })).toBe('x.y.z');
    expect(extractBearerToken({ headers: {} })).toBeNull();
    expect(extractBearerToken({ headers: { authorization: 'Basic abc123' } })).toBeNull();
    expect(extractBearerToken({ headers: { authorization: 'Bearer ' } })).toBeNull();
    expect(extractBearerToken({ headers: { authorization: 'Bearer a.b.c extra' } })).toBeNull();
  });

  it('allows valid token on protected routes and ignores spoofed headers', async () => {
    const { app, buyer } = setupProtectedTestApp();

    const loginRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: { identifier: 'buyer10@fleet.in', password: 'Password1' },
    });

    const res = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/profile',
      headers: {
        Authorization: `Bearer ${loginRes.body.token}`,
        'x-user-id': 'USR-SPOOFED',
        'x-role': 'mediator',
      },
    });

    expect(res.status).toBe(200);
    expect(res.body.auth.sub).toBe(buyer.id);
    expect(res.body.auth.userId).toBe(buyer.id);
    expect(res.body.auth.role).toBe('customer');
    expect(res.body.auth.dashboardRole).toBe('buyer');
    expect(res.body.user.email).toBe('buyer10@fleet.in');
    expect(res.body.user.password_hash).toBeUndefined();
  });

  it('rejects missing, malformed, tampered, unsigned, and wrong-secret tokens with 401', async () => {
    const { app, buyer } = setupProtectedTestApp();

    const missing = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/profile',
    });
    expect(missing.status).toBe(401);

    const malformed = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/profile',
      headers: { Authorization: 'Bearer not-a-jwt' },
    });
    expect(malformed.status).toBe(401);

    const wrongSecretToken = jwt.sign(
      { sub: buyer.id, role: 'customer', dashboardRole: 'buyer' },
      'wrong-signing-secret',
      { algorithm: 'HS256', expiresIn: '1h' }
    );
    const wrongSecret = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/profile',
      headers: { Authorization: `Bearer ${wrongSecretToken}` },
    });
    expect(wrongSecret.status).toBe(401);

    // Tamper payload after valid signing
    const validToken = jwt.sign(
      { sub: buyer.id, role: 'customer', dashboardRole: 'buyer' },
      jwtSecret,
      { algorithm: 'HS256', expiresIn: '1h' }
    );
    const parts = validToken.split('.');
    const tamperedPayload = Buffer.from(
      JSON.stringify({ sub: buyer.id, role: 'mediator', dashboardRole: 'mediator' })
    ).toString('base64url');
    const tampered = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/profile',
      headers: { Authorization: `Bearer ${parts[0]}.${tamperedPayload}.${parts[2]}` },
    });
    expect(tampered.status).toBe(401);

    // Reject unsigned alg: none token
    const noneHeader = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const nonePayload = Buffer.from(JSON.stringify({ sub: buyer.id, role: 'mediator' })).toString('base64url');
    const unsigned = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/profile',
      headers: { Authorization: `Bearer ${noneHeader}.${nonePayload}.` },
    });
    expect(unsigned.status).toBe(401);
  });

  it('rejects expired tokens with 401 without leaking secrets or stack traces', async () => {
    const { app, buyer } = setupProtectedTestApp();

    const expiredToken = jwt.sign(
      { sub: buyer.id, role: 'customer', dashboardRole: 'buyer' },
      jwtSecret,
      { algorithm: 'HS256', expiresIn: -10 }
    );

    const res = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/profile',
      headers: { Authorization: `Bearer ${expiredToken}` },
    });

    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
    expect(res.body.error).toMatch(/expired/i);
    expect(JSON.stringify(res.body)).not.toContain(jwtSecret);
    expect(res.body.stack).toBeUndefined();
  });

  it('enforces 403 Forbidden for insufficient roles and suspended users, while keeping public routes open', async () => {
    const { db, app, buyer, mediator } = setupProtectedTestApp();

    const buyerToken = jwt.sign(
      { sub: buyer.id, role: 'customer', dashboardRole: 'buyer' },
      jwtSecret,
      { algorithm: 'HS256', expiresIn: '1h' }
    );
    const forbidden = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/mediator-only',
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error).toMatch(/forbidden|permission/i);

    const mediatorToken = jwt.sign(
      { sub: mediator.id, role: 'mediator', dashboardRole: 'mediator' },
      jwtSecret,
      { algorithm: 'HS256', expiresIn: '1h' }
    );
    const allowed = await invokeApp(app, {
      method: 'GET',
      url: '/api/protected/mediator-only',
      headers: { Authorization: `Bearer ${mediatorToken}` },
    });
    expect(allowed.status).toBe(200);
    expect(allowed.body.mediatorId).toBe(mediator.id);

    // Suspended user receives 403 even with an unexpired token
    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(
      USER_STATUS.SUSPENDED,
      buyer.id
    );
    const suspended = await invokeApp(app, {
      method: 'GET',
      url: '/api/auth/me',
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    expect(suspended.status).toBe(403);

    // Public routes remain accessible without Authorization header
    const health = await invokeApp(app, { method: 'GET', url: '/api/auth/health' });
    expect(health.status).toBe(200);

    const reg = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Public Tester',
        email: 'public@fleet.in',
        mobile: '9848033333',
        password: 'Password1',
        confirmPassword: 'Password1',
        role: 'customer',
      },
    });
    expect(reg.status).toBe(201);
  });

  it('rejects requests cleanly with 503 when server JWT_SECRET is missing', async () => {
    const prevSecret = process.env.JWT_SECRET;
    delete process.env.JWT_SECRET;

    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({ db, enableRateLimit: false });

    try {
      const res = await invokeApp(app, {
        method: 'GET',
        url: '/api/auth/me',
        headers: { Authorization: 'Bearer header.payload.signature' },
      });

      expect(res.status).toBe(503);
      expect(res.body.ok).toBe(false);
      expect(res.body.error).toMatch(/configured/i);
      expect(res.body.stack).toBeUndefined();
    } finally {
      if (prevSecret === undefined) {
        delete process.env.JWT_SECRET;
      } else {
        process.env.JWT_SECRET = prevSecret;
      }
    }
  });
});
