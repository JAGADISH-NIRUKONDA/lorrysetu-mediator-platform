import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getDashboardRole,
  validateLoginInput,
  validateRegistrationInput,
} from '../utils/authValidation';

const CURRENT_USER_KEY = 'lorrysetu_current_user_v1';
const AUTH_TOKEN_KEY = 'lorrysetu_auth_token_v1';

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

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...parsed,
      dashboardRole: parsed.dashboardRole || getDashboardRole(parsed.role),
    };
  } catch {
    return null;
  }
}

function loadStoredToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(loadStoredUser);
  const [authToken, setAuthToken] = useState(loadStoredToken);
  const [authChecking, setAuthChecking] = useState(false);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser]);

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

  // Verify existing session token against backend API on mount
  useEffect(() => {
    if (!authToken || typeof fetch !== 'function') return undefined;
    let active = true;
    setAuthChecking(true);

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setCurrentUser(null);
          setAuthToken(null);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            setCurrentUser({
              ...data.user,
              dashboardRole:
                data.user.dashboardRole || getDashboardRole(data.user.role),
            });
          }
        }
      })
      .catch(() => {
        // Keep cached user if API server is temporarily unreachable
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });

    return () => {
      active = false;
    };
  }, [authToken]);

  const login = async ({ identifier, password }) => {
    const validation = validateLoginInput({ identifier, password });
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0];
      return {
        ok: false,
        error: firstError,
        fieldErrors: validation.errors,
      };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.ok) {
        return {
          ok: false,
          error: data?.error || 'Invalid email/mobile number or password.',
          fieldErrors: data?.fieldErrors || {},
        };
      }

      const safeUser = {
        ...data.user,
        dashboardRole:
          data.user.dashboardRole || getDashboardRole(data.user.role),
      };
      setAuthToken(data.token || null);
      setCurrentUser(safeUser);
      return {
        ok: true,
        user: safeUser,
        message: data.message || 'Signed in successfully.',
      };
    } catch {
      return {
        ok: false,
        error: 'Unable to reach authentication server. Please try again.',
        fieldErrors: {},
      };
    }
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
        error: firstError,
        fieldErrors: validation.errors,
      };
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: validation.normalized.fullName,
          email: validation.normalized.email,
          mobile: validation.normalized.mobile,
          password,
          confirmPassword,
          role: validation.normalized.role,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.ok) {
        return {
          ok: false,
          error: data?.error || 'Registration failed. Please review your details.',
          fieldErrors: data?.fieldErrors || {},
        };
      }

      const safeUser = {
        ...data.user,
        dashboardRole:
          data.user.dashboardRole || getDashboardRole(data.user.role),
      };
      setAuthToken(data.token || null);
      setCurrentUser(safeUser);
      return {
        ok: true,
        user: safeUser,
        message: data.message || 'Registration successful!',
      };
    } catch {
      return {
        ok: false,
        error: 'Unable to reach authentication server. Please try again.',
        fieldErrors: {},
      };
    }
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

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authToken,
        authChecking,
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
