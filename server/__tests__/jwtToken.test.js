// @vitest-environment node
import http from 'node:http';
import { PassThrough } from 'node:stream';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { createDatabase, createUser } from '../db.js';
import {
  JwtConfigError,
  buildJwtClaims,
  generateAuthToken,
  resolveJwtConfig,
  verifyAuthToken,
} from '../utils/jwt.js';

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

describe('JWT Token Generation (server/utils/jwt.js & Auth API)', () => {
  const openDbs = [];
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalJwtExpiresIn = process.env.JWT_EXPIRES_IN;

  afterEach(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
    if (originalJwtExpiresIn === undefined) {
      delete process.env.JWT_EXPIRES_IN;
    } else {
      process.env.JWT_EXPIRES_IN = originalJwtExpiresIn;
    }
    while (openDbs.length > 0) {
      try {
        openDbs.pop().close();
      } catch {
        // Ignore already closed DB
      }
    }
  });

  it('reads JWT_SECRET and JWT_EXPIRES_IN from env and refuses hardcoded fallbacks', () => {
    delete process.env.JWT_SECRET;
    delete process.env.JWT_EXPIRES_IN;

    const missingConfig = resolveJwtConfig();
    expect(missingConfig.secret).toBeNull();
    expect(missingConfig.expiresIn).toBe('24h');
    expect(missingConfig.expiresInValid).toBe(true);

    expect(() =>
      generateAuthToken({
        id: 'USR-1',
        role: 'customer',
        dashboard_role: 'buyer',
      })
    ).toThrow(JwtConfigError);

    process.env.JWT_SECRET = 'env-signing-secret-123';
    process.env.JWT_EXPIRES_IN = '15m';

    const envConfig = resolveJwtConfig();
    expect(envConfig.secret).toBe('env-signing-secret-123');
    expect(envConfig.expiresIn).toBe('15m');
    expect(envConfig.expiresInValid).toBe(true);
  });

  it('rejects invalid expiration config and includes only minimal authorized claims', () => {
    expect(
      resolveJwtConfig({ jwtSecret: 'secret', jwtExpiresIn: 'bad-ttl' })
        .expiresInValid
    ).toBe(false);

    expect(() =>
      generateAuthToken(
        { id: 'USR-2', role: 'mediator', dashboard_role: 'mediator' },
        { jwtSecret: 'secret', jwtExpiresIn: 'not-valid' }
      )
    ).toThrow(JwtConfigError);

    const claims = buildJwtClaims({
      id: 'USR-2',
      role: 'truck_owner',
      dashboard_role: 'seller',
      email: 'sensitive@fleet.in',
      mobile: '9848012345',
      password_hash: '$2b$10$hashvalue',
    });

    expect(Object.keys(claims).sort()).toEqual(['dashboardRole', 'role', 'sub']);
    expect(claims).toEqual({
      sub: 'USR-2',
      role: 'truck_owner',
      dashboardRole: 'seller',
    });

    const token = generateAuthToken(claimsFromRow(), {
      jwtSecret: 'test-unit-secret',
      jwtExpiresIn: '30m',
    });
    const decoded = verifyAuthToken(token, { jwtSecret: 'test-unit-secret' });

    expect(decoded.sub).toBe('USR-99');
    expect(decoded.role).toBe('customer');
    expect(decoded.dashboardRole).toBe('buyer');
    expect(decoded.exp - decoded.iat).toBe(1800);
    expect(decoded.email).toBeUndefined();
    expect(decoded.password_hash).toBeUndefined();

    function claimsFromRow() {
      return {
        id: 'USR-99',
        role: 'customer',
        dashboard_role: 'buyer',
        email: 'customer@fleet.in',
        password_hash: 'secret-hash',
      };
    }
  });

  it('issues JWT with configured expiration and ignores client-submitted role/userId on login', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const jwtSecret = 'integration-jwt-secret-key';
    const app = createApp({
      db,
      jwtSecret,
      jwtExpiresIn: '2h',
      enableRateLimit: false,
    });

    const passwordHash = bcrypt.hashSync('Password1', 10);
    const created = createUser(db, {
      id: 'USR-DRIVER-7',
      fullName: 'Ramesh Driver',
      email: 'ramesh@fleet.in',
      mobile: '9848012345',
      passwordHash,
      role: 'driver',
    });

    const res = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'ramesh@fleet.in',
        password: 'Password1',
        // Attempted client privilege escalation must be ignored:
        role: 'mediator',
        userId: 'USR-ADMIN-OVERRIDE',
        sub: 'USR-ADMIN-OVERRIDE',
      },
    });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.id).toBe(created.id);
    expect(res.body.user.role).toBe('driver');
    expect(res.body.user.dashboardRole).toBe('seller');
    expect(res.body.user.password_hash).toBeUndefined();

    const decoded = jwt.verify(res.body.token, jwtSecret);
    expect(Object.keys(decoded).sort()).toEqual([
      'dashboardRole',
      'exp',
      'iat',
      'role',
      'sub',
    ]);
    expect(decoded.sub).toBe(created.id);
    expect(decoded.role).toBe('driver');
    expect(decoded.dashboardRole).toBe('seller');
    expect(decoded.exp - decoded.iat).toBe(7200);
  });

  it('never issues tokens for invalid credentials and handles missing JWT_SECRET safely', async () => {
    delete process.env.JWT_SECRET;
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({ db, enableRateLimit: false });

    const passwordHash = bcrypt.hashSync('Password1', 10);
    createUser(db, {
      id: 'USR-CUST-5',
      fullName: 'Sita Logistics',
      email: 'sita@fleet.in',
      mobile: '9849012345',
      passwordHash,
      role: 'customer',
    });

    // Wrong password still returns 401 and produces no token
    const badLogin = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'sita@fleet.in',
        password: 'WrongPassword1',
      },
    });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.token).toBeUndefined();

    // Valid credentials when JWT_SECRET is missing return safe 503 error without token or secrets
    const missingSecretLogin = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'sita@fleet.in',
        password: 'Password1',
      },
    });
    expect(missingSecretLogin.status).toBe(503);
    expect(missingSecretLogin.body.ok).toBe(false);
    expect(missingSecretLogin.body.token).toBeUndefined();
    expect(missingSecretLogin.body.error).toMatch(/configuration/i);

    // Protected route fails safely when JWT_SECRET is missing
    const meMissingSecret = await invokeApp(app, {
      method: 'GET',
      url: '/api/auth/me',
      headers: { Authorization: 'Bearer some.fake.token' },
    });
    expect(meMissingSecret.status).toBe(503);
    expect(meMissingSecret.body.ok).toBe(false);
  });
});
