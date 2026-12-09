/**
 * Centralized Authentication API client for LorrySetu.
 * Reads base URL from VITE_API_BASE_URL (defaults to relative /api via Vite proxy).
 */

export function getApiBaseUrl() {
  const raw = import.meta.env?.VITE_API_BASE_URL || '';
  return String(raw).trim().replace(/\/+$/, '');
}

async function parseJsonSafely(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Authenticates a user via POST /api/auth/login.
 * Sends only email/identifier and password (never client-side roles).
 *
 * @param {{ identifier?: string, email?: string, password: string }} credentials
 * @returns {Promise<{
 *   ok: boolean,
 *   status: number,
 *   message?: string,
 *   token?: string,
 *   user?: Object,
 *   error?: string,
 *   fieldErrors?: Record<string, string>
 * }>}
 */
export async function loginUser({ identifier, email, password }) {
  const endpoint = `${getApiBaseUrl()}/api/auth/login`;
  const cleanIdentifier = String(identifier ?? email ?? '').trim();

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        identifier: cleanIdentifier,
        password: String(password || ''),
      }),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error:
        'Unable to reach the authentication server. Please check your network connection and try again.',
      fieldErrors: {},
    };
  }

  const data = await parseJsonSafely(response);

  if (!response.ok || data?.ok === false) {
    const serverFallback =
      response.status >= 500
        ? 'Server error during sign in. Please try again shortly.'
        : response.status === 401
          ? 'Invalid email address or password.'
          : 'Unable to sign in. Please check your credentials and try again.';

    return {
      ok: false,
      status: response.status,
      error: data?.error || data?.message || serverFallback,
      fieldErrors:
        data?.fieldErrors && typeof data.fieldErrors === 'object'
          ? data.fieldErrors
          : {},
    };
  }

  if (!data?.token || !data?.user) {
    return {
      ok: false,
      status: response.status,
      error: 'Invalid authentication response from server.',
      fieldErrors: {},
    };
  }

  return {
    ok: true,
    status: response.status,
    message: data.message || 'Signed in successfully.',
    token: data.token,
    user: data.user,
  };
}

/**
 * Verifies an existing JWT token via GET /api/auth/me.
 *
 * @param {string} token
 * @returns {Promise<{ ok: boolean, status: number, user?: Object, error?: string }>}
 */
export async function fetchCurrentUser(token) {
  if (!token) {
    return { ok: false, status: 401, error: 'Authentication token is missing.' };
  }

  const endpoint = `${getApiBaseUrl()}/api/auth/me`;
  let response;
  try {
    response = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Unable to reach authentication server.',
    };
  }

  const data = await parseJsonSafely(response);
  if (!response.ok || data?.ok === false || !data?.user) {
    return {
      ok: false,
      status: response.status,
      error: data?.error || 'Session expired or invalid.',
    };
  }

  return {
    ok: true,
    status: response.status,
    user: data.user,
  };
}

/**
 * Registers a new user via POST /api/auth/register.
 *
 * @param {{
 *   fullName: string,
 *   email: string,
 *   mobile: string,
 *   password: string,
 *   confirmPassword?: string,
 *   role: string
 * }} payload
 * @returns {Promise<{
 *   ok: boolean,
 *   status: number,
 *   message?: string,
 *   token?: string,
 *   user?: Object,
 *   error?: string,
 *   fieldErrors?: Record<string, string>
 * }>}
 */
export async function registerUser({
  fullName,
  email,
  mobile,
  password,
  confirmPassword,
  role,
}) {
  const endpoint = `${getApiBaseUrl()}/api/auth/register`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        fullName,
        email,
        mobile,
        password,
        confirmPassword: confirmPassword !== undefined ? confirmPassword : password,
        role,
      }),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error:
        'Unable to reach the registration server. Please check your network connection and try again.',
      fieldErrors: {},
    };
  }

  const data = await parseJsonSafely(response);

  if (!response.ok || data?.ok === false) {
    const serverFallback =
      response.status >= 500
        ? 'Server error during registration. Please try again shortly.'
        : 'Registration failed. Please verify your details and try again.';

    return {
      ok: false,
      status: response.status,
      error: data?.error || data?.message || serverFallback,
      fieldErrors:
        data?.fieldErrors && typeof data.fieldErrors === 'object'
          ? data.fieldErrors
          : {},
    };
  }

  return {
    ok: true,
    status: response.status,
    message:
      data?.message ||
      'Registration successful! Please sign in with your credentials.',
    token: data?.token || null,
    user: data?.user || null,
  };
}

/**
 * Requests a password reset link via POST /api/auth/forgot-password.
 *
 * @param {{ email: string }} payload
 * @returns {Promise<{
 *   ok: boolean,
 *   status: number,
 *   message?: string,
 *   error?: string,
 *   fieldErrors?: Record<string, string>
 * }>}
 */
export async function requestPasswordReset({ email }) {
  const endpoint = `${getApiBaseUrl()}/api/auth/forgot-password`;
  const cleanEmail = String(email || '').trim().toLowerCase();

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email: cleanEmail }),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error:
        'Unable to reach the authentication server. Please check your network connection and try again.',
      fieldErrors: {},
    };
  }

  const data = await parseJsonSafely(response);

  if (!response.ok || data?.ok === false) {
    const serverFallback =
      response.status >= 500
        ? 'Password reset service is currently unavailable. Please try again later.'
        : 'Unable to process password reset request. Please check your email and try again.';

    return {
      ok: false,
      status: response.status,
      error: data?.error || data?.message || serverFallback,
      fieldErrors:
        data?.fieldErrors && typeof data.fieldErrors === 'object'
          ? data.fieldErrors
          : {},
    };
  }

  return {
    ok: true,
    status: response.status,
    message:
      data?.message ||
      'If an account matches this email address, password reset instructions have been sent.',
  };
}

/**
 * Resets a user password using a reset token via POST /api/auth/reset-password.
 *
 * @param {{ token: string, password: string, confirmPassword: string }} payload
 * @returns {Promise<{
 *   ok: boolean,
 *   status: number,
 *   message?: string,
 *   error?: string,
 *   fieldErrors?: Record<string, string>
 * }>}
 */
export async function resetPassword({ token, password, confirmPassword }) {
  const endpoint = `${getApiBaseUrl()}/api/auth/reset-password`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        token: String(token || '').trim(),
        password: String(password || ''),
        confirmPassword: String(confirmPassword || ''),
      }),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error:
        'Unable to reach the authentication server. Please check your network connection and try again.',
      fieldErrors: {},
    };
  }

  const data = await parseJsonSafely(response);

  if (!response.ok || data?.ok === false) {
    const serverFallback =
      response.status >= 500
        ? 'Server error while resetting password. Please try again shortly.'
        : 'Unable to reset password. The link may be invalid or expired.';

    return {
      ok: false,
      status: response.status,
      error: data?.error || data?.message || serverFallback,
      fieldErrors:
        data?.fieldErrors && typeof data.fieldErrors === 'object'
          ? data.fieldErrors
          : {},
    };
  }

  return {
    ok: true,
    status: response.status,
    message:
      data?.message ||
      'Your password has been reset successfully. You can now sign in with your new password.',
  };
}
