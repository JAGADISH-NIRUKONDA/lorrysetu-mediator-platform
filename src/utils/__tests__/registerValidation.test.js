import { describe, expect, it } from 'vitest';
import {
  getPasswordChecks,
  normalizeIndianMobile,
  VALID_REGISTRATION_ROLES,
  validateRegistration,
  validateRegistrationField,
} from '../registerValidation';

describe('registerValidation', () => {
  it('validates Full Name (required, minimum 3 characters)', () => {
    expect(validateRegistrationField('fullName', '').errorKey).toBe(
      'errFullNameRequired'
    );
    expect(validateRegistrationField('fullName', '   ').errorKey).toBe(
      'errFullNameRequired'
    );
    expect(validateRegistrationField('fullName', 'AB').errorKey).toBe(
      'errFullNameMin'
    );
    expect(validateRegistrationField('fullName', 'Ravi').error).toBe('');
  });

  it('validates Email Address format', () => {
    expect(validateRegistrationField('email', '').errorKey).toBe(
      'errEmailRequired'
    );
    for (const bad of ['plain', 'user@', 'user@domain', '@domain.com', 'a b@c.in']) {
      expect(validateRegistrationField('email', bad).errorKey).toBe(
        'errEmailInvalid'
      );
    }
    expect(validateRegistrationField('email', 'Kumar@Fleet.in').error).toBe('');
  });

  it('validates 10-digit Indian Mobile Number and normalizes +91 / 0 prefixes', () => {
    expect(validateRegistrationField('mobile', '').errorKey).toBe(
      'errMobileRequired'
    );
    for (const bad of ['12345', '5848012345', '984801234', '984801234567']) {
      expect(validateRegistrationField('mobile', bad).errorKey).toBe(
        'errMobileInvalid'
      );
    }

    expect(normalizeIndianMobile('+91 98480-12345')).toEqual({
      isValid: true,
      normalized: '9848012345',
    });
    expect(normalizeIndianMobile('09848012345')).toEqual({
      isValid: true,
      normalized: '9848012345',
    });
    expect(validateRegistrationField('mobile', '9848012345').error).toBe('');
  });

  it('validates Password minimum 8 chars + uppercase, lowercase, number, and special character', () => {
    expect(validateRegistrationField('password', '').errorKey).toBe(
      'errPasswordRequired'
    );
    expect(validateRegistrationField('password', 'Ab1!xyz').errorKey).toBe(
      'errPasswordMin'
    );
    // Missing uppercase
    expect(validateRegistrationField('password', 'lorry@2026').errorKey).toBe(
      'errPasswordComplexity'
    );
    // Missing lowercase
    expect(validateRegistrationField('password', 'LORRY@2026').errorKey).toBe(
      'errPasswordComplexity'
    );
    // Missing number
    expect(validateRegistrationField('password', 'Lorry@Pass').errorKey).toBe(
      'errPasswordComplexity'
    );
    // Missing special character
    expect(validateRegistrationField('password', 'Lorry2026').errorKey).toBe(
      'errPasswordComplexity'
    );

    const checks = getPasswordChecks('Lorry@2026');
    expect(checks).toEqual({
      minLength: true,
      hasUppercase: true,
      hasLowercase: true,
      hasNumber: true,
      hasSpecialChar: true,
      allMet: true,
    });
    expect(validateRegistrationField('password', 'Lorry@2026').error).toBe('');
  });

  it('validates Confirm Password matches Password', () => {
    expect(
      validateRegistrationField('confirmPassword', '', {
        password: 'Lorry@2026',
      }).errorKey
    ).toBe('errConfirmRequired');

    expect(
      validateRegistrationField('confirmPassword', 'Different@1', {
        password: 'Lorry@2026',
      }).errorKey
    ).toBe('errConfirmMismatch');

    expect(
      validateRegistrationField('confirmPassword', 'Lorry@2026', {
        password: 'Lorry@2026',
      }).error
    ).toBe('');
  });

  it('requires selecting a valid role', () => {
    expect(validateRegistrationField('role', '').errorKey).toBe(
      'errRoleRequired'
    );
    expect(validateRegistrationField('role', 'superadmin').errorKey).toBe(
      'errRoleRequired'
    );

    for (const validRole of VALID_REGISTRATION_ROLES) {
      expect(validateRegistrationField('role', validRole).error).toBe('');
    }
  });

  it('prevents submission when any field fails and returns normalized data when valid', () => {
    const failed = validateRegistration({
      fullName: 'Jo',
      email: 'bad-email',
      mobile: '12345',
      password: 'weak',
      confirmPassword: 'other',
      role: '',
    });

    expect(failed.isValid).toBe(false);
    expect(Object.keys(failed.errors)).toEqual([
      'fullName',
      'email',
      'mobile',
      'password',
      'confirmPassword',
      'role',
    ]);

    const passed = validateRegistration({
      fullName: '  Srinivas Transport  ',
      email: 'SRINIVAS@FLEET.IN ',
      mobile: '+91 98480 12345',
      password: 'Lorry@2026',
      confirmPassword: 'Lorry@2026',
      role: 'seller',
    });

    expect(passed.isValid).toBe(true);
    expect(passed.errors).toEqual({});
    expect(passed.normalized).toEqual({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      role: 'seller',
    });
  });
});
