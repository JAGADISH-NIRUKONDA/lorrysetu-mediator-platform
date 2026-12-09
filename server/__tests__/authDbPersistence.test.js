// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { PassThrough } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import {
  classifyDatabaseError,
  createDatabase,
  createUser,
} from '../db.js';
import { createApp } from '../app.js';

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

describe('User Registration Database Storage & Persistence', () => {
  const tempDirs = [];
  const openDbs = [];

  function makeTempDbPath() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lorrysetu-db-test-'));
    tempDirs.push(dir);
    return path.join(dir, 'lorrysetu.db');
  }

  afterEach(() => {
    for (const db of openDbs.splice(0)) {
      try {
        db.close();
      } catch {
        // already closed
      }
    }
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('stores all user fields in SQLite with bcrypt password hash and omits sensitive password from API responses', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({
      db,
      jwtSecret: 'test-db-secret-key-987654321',
      enableRateLimit: false,
    });

    const res = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Srinivas Transport',
        email: 'Srinivas@Fleet.in',
        mobile: '+91 98480 12345',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'seller',
      },
    });

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.user).toMatchObject({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      role: 'truck_owner',
      dashboardRole: 'seller',
      status: 'active',
    });
    expect(res.body.user.createdAt).toBeTruthy();
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.password_hash).toBeUndefined();

    // Verify raw DB row stores hashed password & all required columns
    const row = db
      .prepare(
        'SELECT full_name, email, mobile, password_hash, role, created_at, status FROM users WHERE email = ?'
      )
      .get('srinivas@fleet.in');

    expect(row.full_name).toBe('Srinivas Transport');
    expect(row.email).toBe('srinivas@fleet.in');
    expect(row.mobile).toBe('9848012345');
    expect(row.role).toBe('truck_owner');
    expect(row.status).toBe('active');
    expect(row.created_at).toBeTruthy();
    expect(row.password_hash).toMatch(/^\$2[aby]\$/);
    expect(row.password_hash).not.toBe('Password@123');
    expect(await bcrypt.compare('Password@123', row.password_hash)).toBe(true);
    expect(await bcrypt.compare('WrongPass@123', row.password_hash)).toBe(false);
  });

  it('prevents duplicate email and duplicate mobile registrations at both API and DB constraint levels', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({
      db,
      jwtSecret: 'test-db-secret-key-987654321',
      enableRateLimit: false,
    });

    const first = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Ravi Kumar',
        email: 'ravi@transport.in',
        mobile: '9849067123',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'buyer',
      },
    });
    expect(first.status).toBe(201);

    // Duplicate email (case-insensitive)
    const dupEmail = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Another User',
        email: 'RAVI@TRANSPORT.IN',
        mobile: '9849099999',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'buyer',
      },
    });
    expect(dupEmail.status).toBe(409);
    expect(dupEmail.body.fieldErrors.email).toBeDefined();

    // Duplicate mobile (with +91 prefix)
    const dupMobile = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Third User',
        email: 'third@transport.in',
        mobile: '+91 98490-67123',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'mediator',
      },
    });
    expect(dupMobile.status).toBe(409);
    expect(dupMobile.body.fieldErrors.mobile).toBeDefined();

    // Direct DB UNIQUE constraint test (bypassing route pre-checks)
    const hash = await bcrypt.hash('Password@123', 10);
    expect(() =>
      createUser(db, {
        fullName: 'Direct Dup',
        email: 'ravi@transport.in',
        mobile: '9849088888',
        passwordHash: hash,
        role: 'buyer',
      })
    ).toThrow(/UNIQUE constraint failed: users\.email/);

    try {
      createUser(db, {
        fullName: 'Direct Mobile Dup',
        email: 'unique@transport.in',
        mobile: '9849067123',
        passwordHash: hash,
        role: 'buyer',
      });
    } catch (err) {
      const classified = classifyDatabaseError(err);
      expect(classified.status).toBe(409);
      expect(classified.fieldErrors.mobile).toBeDefined();
    }
  });

  it('persists registered users across database close and simulated server restart', async () => {
    const dbPath = makeTempDbPath();

    // Server Instance 1
    const db1 = createDatabase(dbPath);
    const app1 = createApp({
      db: db1,
      jwtSecret: 'persistent-restart-secret-12345',
      enableRateLimit: false,
    });

    const regRes = await invokeApp(app1, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Deccan Freight Carriers',
        email: 'deccan@freight.in',
        mobile: '9989011223',
        password: 'Deccan@2026',
        confirmPassword: 'Deccan@2026',
        role: 'Transport Company',
      },
    });
    expect(regRes.status).toBe(201);
    const issuedToken = regRes.body.token;

    // Simulate server shutdown
    db1.close();

    // Server Instance 2 (re-opening same SQLite file on disk)
    const db2 = createDatabase(dbPath);
    openDbs.push(db2);
    const app2 = createApp({
      db: db2,
      jwtSecret: 'persistent-restart-secret-12345',
      enableRateLimit: false,
    });

    // Verify login works after restart via email and mobile
    const loginEmail = await invokeApp(app2, {
      method: 'POST',
      url: '/api/auth/login',
      body: {
        identifier: 'deccan@freight.in',
        password: 'Deccan@2026',
      },
    });
    expect(loginEmail.status).toBe(200);
    expect(loginEmail.body.user).toMatchObject({
      fullName: 'Deccan Freight Carriers',
      email: 'deccan@freight.in',
      mobile: '9989011223',
      role: 'transport_company',
      status: 'active',
    });
    expect(loginEmail.body.user.password_hash).toBeUndefined();

    // Verify existing JWT still resolves user on restarted server
    const meRes = await invokeApp(app2, {
      method: 'GET',
      url: '/api/auth/me',
      headers: { Authorization: `Bearer ${issuedToken}` },
    });
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('deccan@freight.in');

    // Verify duplicate email/mobile are still blocked after restart
    const postRestartDup = await invokeApp(app2, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Duplicate After Restart',
        email: 'deccan@freight.in',
        mobile: '9989077889',
        password: 'Deccan@2026',
        confirmPassword: 'Deccan@2026',
        role: 'driver',
      },
    });
    expect(postRestartDup.status).toBe(409);
  });

  it('migrates legacy users table without status column and handles closed DB errors safely', async () => {
    const dbPath = makeTempDbPath();

    // Create legacy users table missing `status`
    const legacyDb = new DatabaseSync(dbPath);
    legacyDb.exec(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        username TEXT UNIQUE,
        email TEXT NOT NULL UNIQUE,
        mobile TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        dashboard_role TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
    legacyDb.close();

    // Re-open with createDatabase -> migrates cleanly
    const db = createDatabase(dbPath);
    const cols = db.prepare('PRAGMA table_info(users)').all();
    expect(cols.some((c) => c.name === 'status')).toBe(true);

    const app = createApp({
      db,
      jwtSecret: 'test-db-secret-key-987654321',
      enableRateLimit: false,
    });

    // Close DB to force a DB error during registration
    db.close();
    const errRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: {
        fullName: 'Failure Case',
        email: 'fail@test.in',
        mobile: '9848012345',
        password: 'Password@1',
        confirmPassword: 'Password@1',
        role: 'buyer',
      },
    });

    expect(errRes.status).toBe(503);
    expect(errRes.body.ok).toBe(false);
    expect(errRes.body.error).toMatch(/database service unavailable/i);
  });

  it('rejects missing required fields, invalid email, invalid mobile, and invalid password without writing to database', async () => {
    const db = createDatabase(':memory:');
    openDbs.push(db);
    const app = createApp({
      db,
      jwtSecret: 'test-db-secret-key-987654321',
      enableRateLimit: false,
    });

    const cases = [
      {
        payload: {},
        expectedFields: ['fullName', 'email', 'mobile', 'password', 'confirmPassword', 'role'],
      },
      {
        payload: {
          fullName: 'Ravi Kumar',
          email: 'invalid-email',
          mobile: '9848012345',
          password: 'Password1',
          confirmPassword: 'Password1',
          role: 'customer',
        },
        expectedFields: ['email'],
      },
      {
        payload: {
          fullName: 'Ravi Kumar',
          email: 'ravi@fleet.in',
          mobile: '12345',
          password: 'Password1',
          confirmPassword: 'Password1',
          role: 'customer',
        },
        expectedFields: ['mobile'],
      },
      {
        payload: {
          fullName: 'Ravi Kumar',
          email: 'ravi@fleet.in',
          mobile: '9848012345',
          password: 'short',
          confirmPassword: 'short',
          role: 'customer',
        },
        expectedFields: ['password'],
      },
    ];

    for (const { payload, expectedFields } of cases) {
      const res = await invokeApp(app, {
        method: 'POST',
        url: '/api/auth/register',
        body: payload,
      });
      expect(res.status).toBe(400);
      expect(res.body.ok).toBe(false);
      for (const field of expectedFields) {
        expect(res.body.fieldErrors[field]).toBeDefined();
      }
    }

    const rowCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    expect(rowCount).toBe(0);
  });
});
