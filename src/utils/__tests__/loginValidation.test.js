import { describe, expect, it } from 'vitest';
import {
  isValidEmail,
  validateLoginField,
  validateLoginForm,
} from '../loginValidation';

describe('loginValidation utilities', () => {
  it('validates standard email formats accurately', () => {
    expect(isValidEmail('buyer@example.com')).toBe(true);
    expect(isValidEmail('  fleet.owner@transport.in  ')).toBe(true);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail('user@domain')).toBe(false);
    expect(isValidEmail('@fleet.in')).toBe(false);
  });

  it('rejects empty email and whitespace-only email', () => {
    expect(validateLoginField('email', '')).toEqual({
      error: 'Please enter your email address.',
      errorKey: 'authLoginEmailRequired',
    });
    expect(validateLoginField('email', '   ')).toEqual({
      error: 'Please enter your email address.',
      errorKey: 'authLoginEmailRequired',
    });
  });

  it('rejects malformed email addresses', () => {
    expect(validateLoginField('email', 'not-an-email')).toEqual({
      error: 'Please enter a valid email address (e.g. name@fleet.in).',
      errorKey: 'authLoginEmailInvalid',
    });
  });

  it('rejects missing or whitespace-only password', () => {
    expect(validateLoginField('password', '')).toEqual({
      error: 'Please enter your password.',
      errorKey: 'authLoginPasswordRequired',
    });
    expect(validateLoginField('password', '   ')).toEqual({
      error: 'Please enter your password.',
      errorKey: 'authLoginPasswordRequired',
    });
  });

  it('returns isValid=true when email and password are valid', () => {
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      isValid: false,
      errors: {
        email: 'Please enter your email address.',
        password: 'Please enter your password.',
      },
      errorKeys: {
        email: 'authLoginEmailRequired',
        password: 'authLoginPasswordRequired',
      },
    });

    expect(
      validateLoginForm({
        email: 'buyer@example.com',
        password: 'demo_pass',
      })
    ).toEqual({
      isValid: true,
      errors: {},
      errorKeys: {},
    });
  });
});
