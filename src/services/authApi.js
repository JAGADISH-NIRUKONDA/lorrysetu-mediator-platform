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
    user: data?.user || null,
  };
}
