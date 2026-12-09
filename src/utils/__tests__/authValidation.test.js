import { describe, expect, it } from 'vitest';
import {
  getDashboardRole,
  normalizeMobile,
  REGISTRATION_ROLES,
  validateLoginInput,
  validateRegistrationInput,
} from '../authValidation';

describe('authValidation', () => {
  it('supports all 5 required registration roles and maps dashboard roles cleanly', () => {
    expect(REGISTRATION_ROLES.map((r) => r.label)).toEqual([
      'Customer',
      'Mediator',
      'Truck Owner',
      'Driver',
      'Transport Company',
    ]);

    expect(getDashboardRole('Customer')).toBe('buyer');
    expect(getDashboardRole('Mediator')).toBe('mediator');
    expect(getDashboardRole('Truck Owner')).toBe('seller');
    expect(getDashboardRole('Driver')).toBe('seller');
    expect(getDashboardRole('Transport Company')).toBe('seller');
  });

  it('normalizes 10-digit and +91 Indian mobile numbers', () => {
    expect(normalizeMobile('+91 98480 12345')).toEqual({
      valid: true,
      normalized: '9848012345',
    });
    expect(normalizeMobile('09848012345')).toEqual({
      valid: true,
      normalized: '9848012345',
    });
    expect(normalizeMobile('1234567890').valid).toBe(false);
  });

  it('validates registration payload and rejects mismatched passwords or weak fields', () => {
    const valid = validateRegistrationInput({
      fullName: 'Srinivas Transport',
      email: 'SRINIVAS@FLEET.IN',
      mobile: '+91 98480-12345',
      password: 'Password1',
      confirmPassword: 'Password1',
      role: 'Transport Company',
    });

    expect(valid.valid).toBe(true);
    expect(valid.normalized).toEqual({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      role: 'transport_company',
      dashboardRole: 'seller',
    });

    const invalid = validateRegistrationInput({
      fullName: 'A',
      email: 'not-an-email',
      mobile: '12345',
      password: 'short',
      confirmPassword: 'different',
      role: 'invalid_role',
    });

    expect(invalid.valid).toBe(false);
    expect(invalid.errors.fullName).toBeDefined();
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.mobile).toBeDefined();
    expect(invalid.errors.password).toBeDefined();
    expect(invalid.errors.confirmPassword).toBeDefined();
    expect(invalid.errors.role).toBeDefined();
  });

  it('validates login input with either email or mobile number', () => {
    const emailLogin = validateLoginInput({
      identifier: 'Ravi@Transport.in',
      password: 'Password1',
    });
    expect(emailLogin.valid).toBe(true);
    expect(emailLogin.identifierType).toBe('email');
    expect(emailLogin.normalizedIdentifier).toBe('ravi@transport.in');

    const mobileLogin = validateLoginInput({
      identifier: '+91 98480 12345',
      password: 'Password1',
    });
    expect(mobileLogin.valid).toBe(true);
    expect(mobileLogin.identifierType).toBe('mobile');
    expect(mobileLogin.normalizedIdentifier).toBe('9848012345');

    const missing = validateLoginInput({ identifier: '', password: '' });
    expect(missing.valid).toBe(false);
    expect(missing.errors.identifier).toBeDefined();
    expect(missing.errors.password).toBeDefined();
  });
});
