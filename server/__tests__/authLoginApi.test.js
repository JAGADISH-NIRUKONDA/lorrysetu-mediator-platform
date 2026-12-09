// @vitest-environment node
import http from 'node:http';
import { PassThrough } from 'node:stream';
import jwt from 'jsonwebtoken';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { USER_STATUS, createDatabase } from '../db.js';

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

describe('Backend Login API Integration (/api/auth/login & /api/auth/me)', () => {
  const openDbs = [];
  const jwtSecret = 'test-login-api-secret-key';

  afterEach(() => {
    while (openDbs.length > 0) {
      try {
        openDbs.pop().close();
      } catch {
        // Ignore already closed DB
      }
    }
  });

  it('authenticates registered user, returns valid JWT and safe user, and authorizes /api/auth/me', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({ db, jwtSecret, enableRateLimit: false });

    await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Venkat Logistics',
        email: 'venkat@fleet.in',
        mobile: '9848012345',
        password: 'Password1',
        confirmPassword: 'Password1',
        role: 'truck_owner',
      },
    });

    const loginRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'venkat@fleet.in',
        password: 'Password1',
      },
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.ok).toBe(true);
    expect(loginRes.body.token).toBeTruthy();
    expect(loginRes.body.user.email).toBe('venkat@fleet.in');
    expect(loginRes.body.user.role).toBe('truck_owner');
    expect(loginRes.body.user.dashboardRole).toBe('seller');
    expect(loginRes.body.user.password_hash).toBeUndefined();
    expect(loginRes.body.user.password).toBeUndefined();

    const verified = jwt.verify(loginRes.body.token, jwtSecret);
    expect(verified.sub).toBe(loginRes.body.user.id);
    expect(verified.role).toBe('truck_owner');
    expect(verified.dashboardRole).toBe('seller');

    const meRes = await invokeApp(app, {
      method: 'GET',
      url: '/api/auth/me',
      headers: { Authorization: `Bearer ${loginRes.body.token}` },
    });
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.id).toBe(loginRes.body.user.id);
  });

  it('rejects wrong password with 401, suspended accounts with 403, and unauthenticated /me with 401', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({ db, jwtSecret, enableRateLimit: false });

    const regRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Asha Freight',
        email: 'asha@fleet.in',
        mobile: '9849012345',
        password: 'Password1',
        confirmPassword: 'Password1',
        role: 'customer',
      },
    });

    const badPass = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'asha@fleet.in',
        password: 'WrongPassword1',
      },
    });
    expect(badPass.status).toBe(401);
    expect(badPass.body.token).toBeUndefined();

    const noTokenMe = await invokeApp(app, {
      method: 'GET',
      url: '/api/auth/me',
    });
    expect(noTokenMe.status).toBe(401);

    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(
      USER_STATUS.SUSPENDED,
      regRes.body.user.id
    );

    const suspendedRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'asha@fleet.in',
        password: 'Password1',
      },
    });
    expect(suspendedRes.status).toBe(403);
  });
});
