import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import {
  getDashboardRole,
  normalizeEmail,
  normalizeMobile,
  normalizeRole,
} from '../src/utils/authValidation.js';

export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
});

export function toSafeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    username: row.username || null,
    email: row.email,
    mobile: row.mobile,
    phone: row.mobile ? `+91 ${row.mobile}` : '',
    role: row.role,
    dashboardRole: row.dashboard_role || getDashboardRole(row.role),
    status: row.status || USER_STATUS.ACTIVE,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

/**
 * Classifies SQLite database errors into safe HTTP status & user-facing messages
 * without exposing internal schema or stack traces.
 */
export function classifyDatabaseError(err) {
  const msg = String(err?.message || '');
  if (msg.includes('UNIQUE constraint failed')) {
    if (msg.includes('users.email')) {
      return {
        status: 409,
        error: 'An account with this email address is already registered.',
        fieldErrors: {
          email: 'This email address is already registered.',
        },
      };
    }
    if (msg.includes('users.mobile')) {
      return {
        status: 409,
        error: 'An account with this mobile number is already registered.',
        fieldErrors: {
          mobile: 'This mobile number is already registered.',
        },
      };
    }
    return {
      status: 409,
      error: 'An account with this email or mobile number already exists.',
      fieldErrors: {},
    };
  }
  if (msg.includes('NOT NULL constraint failed') || msg.includes('CHECK constraint failed')) {
    return {
      status: 400,
      error: 'Submitted user data violates required constraints.',
      fieldErrors: {},
    };
  }

  return {
    status: 503,
    error: 'Database service unavailable. Please try again shortly.',
    fieldErrors: {},
  };
}

export function createDatabase(dbPath = 'server/data/lorrysetu.db') {
  if (dbPath !== ':memory:') {
    const resolved = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    dbPath = resolved;
  }

  const db = new DatabaseSync(dbPath);

  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA synchronous = NORMAL;');
  }
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      username TEXT UNIQUE,
      email TEXT NOT NULL UNIQUE,
      mobile TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      dashboard_role TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Idempotent migration for pre-existing DB files missing the status column
  const columns = db.prepare('PRAGMA table_info(users)').all();
  if (!columns.some((col) => col.name === 'status')) {
    db.exec("ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active';");
  }

  return db;
}

export function findUserByEmail(db, email) {
  const clean = normalizeEmail(email);
  if (!clean) return null;
  return db.prepare('SELECT * FROM users WHERE email = ?').get(clean) || null;
}

export function findUserByMobile(db, mobile) {
  const { normalized } = normalizeMobile(mobile);
  if (!normalized) return null;
  return db.prepare('SELECT * FROM users WHERE mobile = ?').get(normalized) || null;
}

export function findUserById(db, id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(String(id || '')) || null;
}

export function findUserByIdentifier(db, identifier) {
  const raw = String(identifier || '').trim();
  if (!raw) return null;

  if (raw.includes('@')) {
    return findUserByEmail(db, raw);
  }

  const mobileRes = normalizeMobile(raw);
  if (mobileRes.valid) {
    const byMobile = db
      .prepare('SELECT * FROM users WHERE mobile = ?')
      .get(mobileRes.normalized);
    if (byMobile) return byMobile;
  }

  return (
    db
      .prepare('SELECT * FROM users WHERE lower(username) = ? OR email = ?')
      .get(raw.toLowerCase(), raw.toLowerCase()) || null
  );
}

export function createUser(
  db,
  {
    id,
    fullName,
    username = null,
    email,
    mobile,
    passwordHash,
    role,
    status = USER_STATUS.ACTIVE,
  }
) {
  const userId = id || `USR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const cleanRole = normalizeRole(role) || 'customer';
  const dashboardRole = getDashboardRole(cleanRole);
  const cleanEmail = normalizeEmail(email);
  const { normalized: cleanMobile } = normalizeMobile(mobile);
  const cleanUsername = username ? String(username).trim().toLowerCase() : null;
  const cleanStatus =
    status === USER_STATUS.SUSPENDED ? USER_STATUS.SUSPENDED : USER_STATUS.ACTIVE;

  db.prepare(
    `INSERT INTO users (id, full_name, username, email, mobile, password_hash, role, dashboard_role, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    String(fullName).trim(),
    cleanUsername,
    cleanEmail,
    cleanMobile,
    passwordHash,
    cleanRole,
    dashboardRole,
    cleanStatus
  );

  return findUserById(db, userId);
}

/**
 * Seeds demo accounts ONLY from configured environment variables so no credentials
 * are ever hardcoded in source files.
 */
export function seedDemoUsersFromEnv(db, env = process.env) {
  const candidates = [
    {
      id: 'USR-BUYER-1',
      fullName: env.VITE_BUYER_NAME,
      username: env.VITE_BUYER_USERNAME,
      email: env.VITE_BUYER_EMAIL,
      password: env.VITE_BUYER_PASSWORD,
      mobile: env.VITE_BUYER_MOBILE || '9849067123',
      role: 'customer',
    },
    {
      id: 'USR-SELLER-1',
      fullName: env.VITE_SELLER_NAME,
      username: env.VITE_SELLER_USERNAME,
      email: env.VITE_SELLER_EMAIL,
      password: env.VITE_SELLER_PASSWORD,
      mobile: env.VITE_SELLER_MOBILE || '9848122490',
      role: 'truck_owner',
    },
    {
      id: 'USR-ADMIN-1',
      fullName: env.VITE_MEDIATOR_NAME,
      username: env.VITE_MEDIATOR_USERNAME,
      email: env.VITE_MEDIATOR_EMAIL,
      password: env.VITE_MEDIATOR_PASSWORD,
      mobile: env.VITE_MEDIATOR_MOBILE || '9848020200',
      role: 'mediator',
    },
  ];

  for (const candidate of candidates) {
    if (!candidate.email || !candidate.password || !candidate.fullName) continue;
    const existing = findUserByEmail(db, candidate.email);
    if (existing) continue;

    const passwordHash = bcrypt.hashSync(candidate.password, 10);
    try {
      createUser(db, {
        id: candidate.id,
        fullName: candidate.fullName,
        username: candidate.username,
        email: candidate.email,
        mobile: candidate.mobile,
        passwordHash,
        role: candidate.role,
        status: USER_STATUS.ACTIVE,
      });
    } catch {
      // Ignore conflicts if mobile/username already exists
    }
  }
}
