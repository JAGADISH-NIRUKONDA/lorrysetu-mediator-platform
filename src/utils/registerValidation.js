/**
 * Registration Form Validation utility for LorrySetu.
 * Pure validation helpers used by AuthPage registration flow and unit tests.
 */

export const VALID_REGISTRATION_ROLES = ['buyer', 'seller', 'mediator'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Normalizes an Indian mobile number input (supports optional +91 or leading 0).
 *
 * @param {string} mobile
 * @returns {{ isValid: boolean, normalized: string }}
 */
export function normalizeIndianMobile(mobile) {
  const digitsOnly = String(mobile || '').replace(/\D/g, '');
  let normalized = digitsOnly;

  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    normalized = digitsOnly.slice(2);
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    normalized = digitsOnly.slice(1);
  }

  return {
    isValid: INDIAN_MOBILE_REGEX.test(normalized),
    normalized,
  };
}

/**
 * Evaluates all password strength & complexity criteria.
 *
 * @param {string} password
 * @returns {{
 *   minLength: boolean,
 *   hasUppercase: boolean,
 *   hasLowercase: boolean,
 *   hasNumber: boolean,
 *   hasSpecialChar: boolean,
 *   allMet: boolean
 * }}
 */
export function getPasswordChecks(password) {
  const value = String(password || '');
  const minLength = value.length >= 8;
  const hasUppercase = /[A-Z]/.test(value);
  const hasLowercase = /[a-z]/.test(value);
  const hasNumber = /\d/.test(value);
  const hasSpecialChar = /[^A-Za-z0-9\s]/.test(value);

  return {
    minLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecialChar,
    allMet:
      minLength &&
      hasUppercase &&
      hasLowercase &&
      hasNumber &&
      hasSpecialChar,
  };
}

/**
 * Validates a single registration field and returns both a human-readable message
 * and an i18n translation key (empty string when valid).
 *
 * @param {string} field
 * @param {string} value
 * @param {Object} [allValues]
 * @returns {{ error: string, errorKey: string }}
 */
export function validateRegistrationField(field, value, allValues = {}) {
  switch (field) {
    case 'fullName': {
      const trimmed = String(value || '').trim();
      if (!trimmed) {
        return { error: 'Full name is required.', errorKey: 'errFullNameRequired' };
      }
      if (trimmed.length < 3) {
        return {
          error: 'Full name must be at least 3 characters.',
          errorKey: 'errFullNameMin',
        };
      }
      return { error: '', errorKey: '' };
    }

    case 'email': {
      const trimmed = String(value || '').trim().toLowerCase();
      if (!trimmed) {
        return { error: 'Email address is required.', errorKey: 'errEmailRequired' };
      }
      if (!EMAIL_REGEX.test(trimmed)) {
        return {
          error: 'Please enter a valid email address (e.g. name@fleet.in).',
          errorKey: 'errEmailInvalid',
        };
      }
      return { error: '', errorKey: '' };
    }

    case 'mobile': {
      const raw = String(value || '').trim();
      if (!raw) {
        return {
          error: 'Mobile number is required.',
          errorKey: 'errMobileRequired',
        };
      }
      const { isValid } = normalizeIndianMobile(raw);
      if (!isValid) {
        return {
          error: 'Enter a valid 10-digit Indian mobile number starting with 6–9.',
          errorKey: 'errMobileInvalid',
        };
      }
      return { error: '', errorKey: '' };
    }

    case 'password': {
      const pwd = String(value || '');
      if (!pwd) {
        return {
          error: 'Password is required.',
          errorKey: 'errPasswordRequired',
        };
      }
      const checks = getPasswordChecks(pwd);
      if (!checks.minLength) {
        return {
          error: 'Password must be at least 8 characters long.',
          errorKey: 'errPasswordMin',
        };
      }
      if (
        !checks.hasUppercase ||
        !checks.hasLowercase ||
        !checks.hasNumber ||
        !checks.hasSpecialChar
      ) {
        return {
          error:
            'Password must include uppercase, lowercase, number, and special character.',
          errorKey: 'errPasswordComplexity',
        };
      }
      return { error: '', errorKey: '' };
    }

    case 'confirmPassword': {
      const confirm = String(value || '');
      const pwd = String(allValues.password || '');
      if (!confirm) {
        return {
          error: 'Please confirm your password.',
          errorKey: 'errConfirmRequired',
        };
      }
      if (confirm !== pwd) {
        return {
          error: 'Passwords do not match.',
          errorKey: 'errConfirmMismatch',
        };
      }
      return { error: '', errorKey: '' };
    }

    case 'role': {
      const cleanRole = String(value || '').trim().toLowerCase();
      if (!VALID_REGISTRATION_ROLES.includes(cleanRole)) {
        return {
          error: 'Please select a valid account role.',
          errorKey: 'errRoleRequired',
        };
      }
      return { error: '', errorKey: '' };
    }

    default:
      return { error: '', errorKey: '' };
  }
}

/**
 * Validates the complete registration form payload.
 *
 * @param {Object} values
 * @returns {{
 *   isValid: boolean,
 *   errors: Record<string, string>,
 *   errorKeys: Record<string, string>,
 *   normalized: {
 *     fullName: string,
 *     email: string,
 *     mobile: string,
 *     role: string
 *   }
 * }}
 */
export function validateRegistration(values = {}) {
  const fields = [
    'fullName',
    'email',
    'mobile',
    'password',
    'confirmPassword',
    'role',
  ];

  const errors = {};
  const errorKeys = {};

  for (const field of fields) {
    const result = validateRegistrationField(field, values[field], values);
    if (result.error) {
      errors[field] = result.error;
      errorKeys[field] = result.errorKey;
    }
  }

  const mobileResult = normalizeIndianMobile(values.mobile);

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    errorKeys,
    normalized: {
      fullName: String(values.fullName || '').trim(),
      email: String(values.email || '').trim().toLowerCase(),
      mobile: mobileResult.normalized,
      role: String(values.role || '').trim().toLowerCase(),
    },
  };
}
