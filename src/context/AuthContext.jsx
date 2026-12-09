import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authApi';
import {
  getDashboardRole,
  validateLoginInput,
  validateRegistrationInput,
} from '../utils/authValidation';
import { getJwtExpirationMs, getRemainingSessionMs } from '../utils/jwtSession';

export const CURRENT_USER_KEY = 'lorrysetu_current_user_v1';
export const AUTH_TOKEN_KEY = 'lorrysetu_auth_token_v1';

const env = import.meta.env || {};

export const DEMO_USERS = [
  {
    id: 'USR-BUYER-1',
    fullName: env.VITE_BUYER_NAME || 'Demo Customer',
    username: env.VITE_BUYER_USERNAME || '',
    email: env.VITE_BUYER_EMAIL || '',
    mobile: env.VITE_BUYER_MOBILE || '9849067123',
    password: env.VITE_BUYER_PASSWORD || '',
    role: 'customer',
    dashboardRole: 'buyer',
  },
  {
    id: 'USR-SELLER-1',
    fullName: env.VITE_SELLER_NAME || 'Demo Truck Owner',
    username: env.VITE_SELLER_USERNAME || '',
    email: env.VITE_SELLER_EMAIL || '',
    mobile: env.VITE_SELLER_MOBILE || '9848122490',
    password: env.VITE_SELLER_PASSWORD || '',
    role: 'truck_owner',
    dashboardRole: 'seller',
  },
  {
    id: 'USR-ADMIN-1',
    fullName: env.VITE_MEDIATOR_NAME || 'Demo Mediator',
    username: env.VITE_MEDIATOR_USERNAME || '',
    email: env.VITE_MEDIATOR_EMAIL || '',
    mobile: env.VITE_MEDIATOR_MOBILE || '9848020200',
    password: env.VITE_MEDIATOR_PASSWORD || '',
    role: 'mediator',
    dashboardRole: 'mediator',
  },
];

function sanitizeUserRecord(rawUser) {
  if (!rawUser || typeof rawUser !== 'object') return null;
  const { password: _pwd, passwordHash: _ph, password_hash: _phSnake, ...safe } = rawUser;
  return {
    ...safe,
    dashboardRole: safe.dashboardRole || getDashboardRole(safe.role),
  };
}

function loadStoredToken() {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    return token && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

function loadStoredUser() {
  try {
    // Only restore cached profile when an auth JWT is also present
    if (!loadStoredToken()) {
      localStorage.removeItem(CURRENT_USER_KEY);
      return null;
    }
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    return sanitizeUserRecord(JSON.parse(raw));
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authToken, setAuthToken] = useState(loadStoredToken);
  const [currentUser, setCurrentUser] = useState(loadStoredUser);
  const [authChecking, setAuthChecking] = useState(() => Boolean(loadStoredToken()));
  const [sessionVerified, setSessionVerified] = useState(false);
  const [sessionNotice, setSessionNotice] = useState('');
  const verifiedTokenRef = useRef(null);

  useEffect(() => {
    try {
      if (currentUser && authToken) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser, authToken]);

  useEffect(() => {
    try {
      if (authToken) {
        localStorage.setItem(AUTH_TOKEN_KEY, authToken);
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [authToken]);

  const clearStoredAuthState = useCallback(() => {
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(CURRENT_USER_KEY);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const expireSession = useCallback(
    (notice = 'Your session has expired. Please sign in again.') => {
      verifiedTokenRef.current = null;
      clearStoredAuthState();
      setSessionVerified(false);
      setAuthChecking(false);
      setAuthToken(null);
      setCurrentUser(null);
      setSessionNotice(notice);
    },
    [clearStoredAuthState]
  );

  // Verify existing JWT session restored from storage against backend API
  useEffect(() => {
    if (!authToken) {
      verifiedTokenRef.current = null;
      setSessionVerified(false);
      setAuthChecking(false);
      return undefined;
    }
    if (verifiedTokenRef.current === authToken) {
      setSessionVerified(true);
      setAuthChecking(false);
      return undefined;
    }
    if (typeof fetch !== 'function') {
      setSessionVerified(false);
      setAuthChecking(false);
      return undefined;
    }

    let active = true;
    setAuthChecking(true);

    fetchCurrentUser(authToken)
      .then((res) => {
        if (!active) return;
        if (res.status === 401 || res.status === 403) {
          expireSession(
            'Your session has expired or is invalid. Please sign in again.'
          );
          return;
        }
        if (res.ok && res.user) {
          verifiedTokenRef.current = authToken;
          setSessionVerified(true);
          setSessionNotice('');
          setCurrentUser(sanitizeUserRecord(res.user));
          return;
        }
        setSessionVerified(false);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });

    return () => {
      active = false;
    };
  }, [authToken, expireSession]);

  const login = async ({ identifier, email, password }) => {
    const rawIdentifier = identifier ?? email ?? '';
    const validation = validateLoginInput({ identifier: rawIdentifier, password });
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0];
      return {
        ok: false,
        status: 400,
        error: firstError,
        fieldErrors: validation.errors,
      };
    }

    const res = await loginUser({
      identifier: validation.normalizedIdentifier,
      password,
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: res.error,
        fieldErrors: res.fieldErrors || {},
      };
    }

    const safeUser = sanitizeUserRecord(res.user);
    if (!res.token || !safeUser) {
      return {
        ok: false,
        status: 500,
        error: 'Invalid authentication response from server.',
        fieldErrors: {},
      };
    }

    verifiedTokenRef.current = res.token;
    setSessionVerified(true);
    setSessionNotice('');
    setAuthChecking(false);
    setAuthToken(res.token);
    setCurrentUser(safeUser);
    return {
      ok: true,
      status: res.status,
      user: safeUser,
      message: res.message || 'Signed in successfully.',
    };
  };

  const loginDemo = async (role) => {
    const demo = DEMO_USERS.find(
      (u) => u.role === role || u.dashboardRole === role
    );
    if (!demo || !demo.email || !demo.password) {
      return {
        ok: false,
        error: 'Demo credentials are not configured in environment variables.',
      };
    }
    return login({ identifier: demo.email, password: demo.password });
  };

  const signup = async ({
    fullName,
    email,
    mobile,
    password,
    confirmPassword,
    role,
  }) => {
    const validation = validateRegistrationInput({
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      role,
    });
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0];
      return {
        ok: false,
        status: 400,
        error: firstError,
        fieldErrors: validation.errors,
      };
    }

    const res = await registerUser({
      fullName: validation.normalized.fullName,
      email: validation.normalized.email,
      mobile: validation.normalized.mobile,
      password,
      confirmPassword,
      role: validation.normalized.role,
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: res.error,
        fieldErrors: res.fieldErrors || {},
      };
    }

    const safeUser = sanitizeUserRecord(res.user);
    if (res.token && safeUser) {
      verifiedTokenRef.current = res.token;
      setSessionVerified(true);
      setSessionNotice('');
      setAuthChecking(false);
      setAuthToken(res.token);
      setCurrentUser(safeUser);
    }

    return {
      ok: true,
      status: res.status,
      token: res.token || null,
      user: safeUser,
      message: res.message || 'Registration successful!',
    };
  };

  const reverifySession = useCallback(async () => {
    if (!authToken) {
      expireSession('Your session has expired. Please sign in again.');
      return { ok: false, expired: true, reason: 'missing_token' };
    }

    const expMs = getJwtExpirationMs(authToken);
    if (expMs !== null && Date.now() >= expMs) {
      expireSession('Your session has expired. Please sign in again.');
      return { ok: false, expired: true, reason: 'expired' };
    }

    const res = await fetchCurrentUser(authToken);
    if (res.status === 401 || res.status === 403) {
      const msg =
        res.error || 'Your session has expired or is invalid. Please sign in again.';
      expireSession(msg);
      return { ok: false, expired: true, status: res.status, error: msg };
    }

    if (res.ok && res.user) {
      verifiedTokenRef.current = authToken;
      setSessionVerified(true);
      setCurrentUser(sanitizeUserRecord(res.user));
      return {
        ok: true,
        extended: false,
        reason: 'no_refresh_token',
        remainingMs: getRemainingSessionMs(authToken),
      };
    }

    return {
      ok: false,
      expired: false,
      status: res.status,
      error: res.error || 'Unable to verify your active session right now.',
    };
  }, [authToken, expireSession]);

  const logout = () => {
    verifiedTokenRef.current = null;
    clearStoredAuthState();
    setSessionVerified(false);
    setSessionNotice('');
    setAuthChecking(false);
    setAuthToken(null);
    setCurrentUser(null);
  };

  const clearSessionNotice = () => setSessionNotice('');

  const isAuthenticated = Boolean(
    currentUser && authToken && sessionVerified && !authChecking
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser: isAuthenticated ? currentUser : null,
        authToken: isAuthenticated ? authToken : null,
        isAuthenticated,
        authChecking,
        sessionNotice,
        clearSessionNotice,
        expireSession,
        reverifySession,
        demoUsers: DEMO_USERS,
        login,
        loginDemo,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
