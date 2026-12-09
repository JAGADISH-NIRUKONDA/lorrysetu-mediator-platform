/**
 * Login Form Validation utility for LorrySetu.
 * Pure validation helpers used by AuthPage login flow and unit tests.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Checks whether a trimmed string matches a standard email format.
 *
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim().toLowerCase());
}

/**
 * Validates a single login form field and returns both a human-readable message
 * and an i18n translation key (empty strings when valid).
 *
 * @param {'email' | 'password'} field
 * @param {string} value
 * @returns {{ error: string, errorKey: string }}
 */
export function validateLoginField(field, value) {
  switch (field) {
    case 'email': {
      const trimmed = String(value || '').trim();
      if (!trimmed) {
        return {
          error: 'Please enter your email address.',
          errorKey: 'authLoginEmailRequired',
        };
      }
      if (!isValidEmail(trimmed)) {
        return {
          error: 'Please enter a valid email address (e.g. name@fleet.in).',
          errorKey: 'authLoginEmailInvalid',
        };
      }
      return { error: '', errorKey: '' };
    }

    case 'password': {
      const raw = String(value || '');
      if (!raw.trim()) {
        return {
          error: 'Please enter your password.',
          errorKey: 'authLoginPasswordRequired',
        };
      }
      return { error: '', errorKey: '' };
    }

    default:
      return { error: '', errorKey: '' };
  }
}

/**
 * Validates all login fields together before submission.
 *
 * @param {{ email?: string, password?: string }} values
 * @returns {{
 *   isValid: boolean,
 *   errors: Record<string, string>,
 *   errorKeys: Record<string, string>
 * }}
 */
export function validateLoginForm(values = {}) {
  const emailResult = validateLoginField('email', values.email);
  const passwordResult = validateLoginField('password', values.password);

  const errors = {};
  const errorKeys = {};

  if (emailResult.error) {
    errors.email = emailResult.error;
    errorKeys.email = emailResult.errorKey;
  }

  if (passwordResult.error) {
    errors.password = passwordResult.error;
    errorKeys.password = passwordResult.errorKey;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    errorKeys,
  };
}
