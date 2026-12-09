export const DEFAULT_SESSION_WARNING_WINDOW_MS = 5 * 60 * 1000;

function decodeBase64Url(segment) {
  const normalized = String(segment || '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(paddingLength);

  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    if (typeof TextDecoder === 'function') {
      return new TextDecoder().decode(bytes);
    }
    return binary;
  }

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(padded, 'base64').toString('utf8');
  }

  return '';
}

/**
 * Decodes a JWT payload segment for client-side UI timing hints only.
 * Never treats decoded claims as verified proof of authentication.
 */
export function parseJwtPayload(token) {
  if (typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const json = decodeBase64Url(parts[1]);
    if (!json) return null;
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function getJwtExpirationMs(token) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
    return null;
  }
  if (payload.exp <= 0) return null;
  return payload.exp * 1000;
}

export function getSessionWarningLeadMs(
  token,
  defaultLeadMs = DEFAULT_SESSION_WARNING_WINDOW_MS
) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
    return defaultLeadMs;
  }

  if (typeof payload.iat === 'number' && Number.isFinite(payload.iat) && payload.exp > payload.iat) {
    const totalLifetimeMs = (payload.exp - payload.iat) * 1000;
    if (totalLifetimeMs > 0 && totalLifetimeMs <= defaultLeadMs) {
      return Math.max(1000, Math.floor(totalLifetimeMs * 0.25));
    }
  }

  return defaultLeadMs;
}

export function getRemainingSessionMs(token, nowMs = Date.now()) {
  const expMs = getJwtExpirationMs(token);
  if (expMs === null) return null;
  return Math.max(0, expMs - nowMs);
}

export function formatSessionCountdown(remainingMs) {
  if (typeof remainingMs !== 'number' || !Number.isFinite(remainingMs) || remainingMs <= 0) {
    return '00:00';
  }

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
