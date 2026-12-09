// @vitest-environment node
import { PassThrough } from 'node:stream';
import http from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import { createDatabase } from '../db.js';
import { createApp } from '../app.js';

/**
 * Dispatches a synthetic HTTP request directly through the Express app without
 * opening a TCP socket (so tests run reliably inside restricted sandboxes).
 */
function invokeApp(app, { method = 'GET', url = '/', body = null, headers = {} }) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = {
      host: '127.0.0.1',
      ...Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
      ),
    };

    if (body !== null && body !== undefined) {
      const payload = typeof body === 'string' ? body : JSON.stringify(body);
      req.headers['content-type'] = 'application/json';
      req.headers['content-length'] = String(Buffer.byteLength(payload));
      req.push(payload);
    }
    req.push(null);

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      const result = origEnd(chunk, encoding, cb);
      const text = Buffer.concat(chunks).toString('utf8');
      let parsed = text;
      try {
        parsed = text ? JSON.parse(text) : {};
      } catch {
        // leave as string
      }
      resolve({
        status: res.statusCode,
        headers: res.getHeaders(),
        body: parsed,
      });
      return result;
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

describe('Backend Auth API (/api/auth)', () => {
  let db;
  let app;

  beforeEach(() => {
    db = createDatabase(':memory:');
    app = createApp({
      db,
      jwtSecret: 'test-only-ephemeral-secret-key-123456',
      enableRateLimit: false,
    });
  });

  afterEach(() => {
    db.close();
  });

  it('registers users across all 5 roles with bcrypt hashing and returns a valid JWT', async () => {
    const roles = [
      { role: 'Customer', expectedId: 'customer', expectedDash: 'buyer' },
      { role: 'Mediator', expectedId: 'mediator', expectedDash: 'mediator' },
      { role: 'Truck Owner', expectedId: 'truck_owner', expectedDash: 'seller' },
      { role: 'Driver', expectedId: 'driver', expectedDash: 'seller' },
      {
        role: 'Transport Company',
        expectedId: 'transport_company',
        expectedDash: 'seller',
      },
    ];

    for (let i = 0; i < roles.length; i += 1) {
      const item = roles[i];
      const email = `user${i}@lorrysetu.in`;
      const mobile = `984800000${i}`;
      const password = `PassWord${i}9`;

      const res = await invokeApp(app, {
        method: 'POST',
        url: '/api/auth/register',
        body: {
          fullName: `Test ${item.role}`,
          email,
          mobile,
          password,
          confirmPassword: password,
          role: item.role,
        },
      });

      expect(res.status).toBe(201);
      expect(res.body.ok).toBe(true);
      expect(res.body.token).toBeTypeOf('string');
      expect(res.body.user).toMatchObject({
        fullName: `Test ${item.role}`,
        email,
        mobile,
        role: item.expectedId,
        dashboardRole: item.expectedDash,
      });
      expect(res.body.user.password_hash).toBeUndefined();
      expect(res.body.user.password).toBeUndefined();
      expect(res.headers['x-content-type-options']).toBe('nosniff');

      const stored = db
        .prepare('SELECT password_hash FROM users WHERE email = ?')
        .get(email);
      expect(stored.password_hash).toMatch(/^\$2[aby]\$/);
      expect(await bcrypt.compare(password, stored.password_hash)).toBe(true);
    }
  });

  it('prevents duplicate email and duplicate mobile registrations (even with +91 prefix)', async () => {
    await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'First Owner',
        email: 'owner@fleet.in',
        mobile: '9848011223',
        password: 'Password12',
        confirmPassword: 'Password12',
        role: 'Truck Owner',
      },
    });

    const dupEmail = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Second Owner',
        email: 'OWNER@fleet.in',
        mobile: '9848099887',
        password: 'Password12',
        confirmPassword: 'Password12',
        role: 'Truck Owner',
      },
    });
    expect(dupEmail.status).toBe(409);
    expect(dupEmail.body.fieldErrors.email).toBeDefined();

    const dupMobile = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Third Owner',
        email: 'third@fleet.in',
        mobile: '+91 98480 11223',
        password: 'Password12',
        confirmPassword: 'Password12',
        role: 'Driver',
      },
    });
    expect(dupMobile.status).toBe(409);
    expect(dupMobile.body.fieldErrors.mobile).toBeDefined();
  });

  it('rejects invalid registration input on the backend', async () => {
    const res = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'X',
        email: 'bad',
        mobile: '123',
        password: 'weak',
        confirmPassword: 'other',
        role: 'Unknown',
      },
    });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
    expect(res.body.fieldErrors).toHaveProperty('fullName');
    expect(res.body.fieldErrors).toHaveProperty('email');
    expect(res.body.fieldErrors).toHaveProperty('mobile');
    expect(res.body.fieldErrors).toHaveProperty('password');
    expect(res.body.fieldErrors).toHaveProperty('confirmPassword');
    expect(res.body.fieldErrors).toHaveProperty('role');
  });

  it('logs in via email or mobile number and validates /api/auth/me token', async () => {
    await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Ramesh Logistics',
        email: 'ramesh@logistics.in',
        mobile: '9989012345',
        password: 'FleetPass99',
        confirmPassword: 'FleetPass99',
        role: 'Transport Company',
      },
    });

    const emailLogin = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'ramesh@logistics.in',
        password: 'FleetPass99',
      },
    });
    expect(emailLogin.status).toBe(200);
    expect(emailLogin.body.user.role).toBe('transport_company');
    expect(emailLogin.body.token).toBeTruthy();

    const mobileLogin = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: '+91 99890 12345',
        password: 'FleetPass99',
      },
    });
    expect(mobileLogin.status).toBe(200);
    expect(mobileLogin.body.user.email).toBe('ramesh@logistics.in');

    const badPass = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: '9989012345',
        password: 'WrongPassword1',
      },
    });
    expect(badPass.status).toBe(401);

    const meRes = await invokeApp(app, {
      method: 'GET',
      url: '/api/auth/me',
      headers: {
        Authorization: `Bearer ${mobileLogin.body.token}`,
      },
    });
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.fullName).toBe('Ramesh Logistics');

    const unauthRes = await invokeApp(app, {
      method: 'GET',
      url: '/api/auth/me',
    });
    expect(unauthRes.status).toBe(401);
  });
});
