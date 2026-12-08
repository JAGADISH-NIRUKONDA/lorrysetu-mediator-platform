import React, { createContext, useContext, useEffect, useState } from 'react';
import { registerUser } from '../services/authApi';

const USERS_STORAGE_KEY = 'lorrysetu_users_v1';
const CURRENT_USER_KEY = 'lorrysetu_current_user_v1';

const env = import.meta.env || {};

export const DEMO_USERS = [
  {
    id: 'USR-BUYER-1',
    fullName: env.VITE_BUYER_NAME || 'Demo Buyer',
    username: env.VITE_BUYER_USERNAME || 'demo_buyer',
    email: env.VITE_BUYER_EMAIL || 'buyer@example.com',
    password: env.VITE_BUYER_PASSWORD || 'demo_pass',
    role: 'buyer',
    phone: '+91 98490 67123',
  },
  {
    id: 'USR-SELLER-1',
    fullName: env.VITE_SELLER_NAME || 'Demo Seller',
    username: env.VITE_SELLER_USERNAME || 'demo_seller',
    email: env.VITE_SELLER_EMAIL || 'seller@example.com',
    password: env.VITE_SELLER_PASSWORD || 'demo_pass',
    role: 'seller',
    phone: '+91 98481 22490',
  },
  {
    id: 'USR-ADMIN-1',
    fullName: env.VITE_MEDIATOR_NAME || 'Demo Mediator',
    username: env.VITE_MEDIATOR_USERNAME || 'demo_mediator',
    email: env.VITE_MEDIATOR_EMAIL || 'mediator@example.com',
    password: env.VITE_MEDIATOR_PASSWORD || 'demo_pass',
    role: 'mediator',
    phone: '+91 98480 20200',
  },
];

function loadInitialUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return DEMO_USERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEMO_USERS;

    // Keep custom non-password entries if any and refresh demo users from .env
    const demoIds = new Set(DEMO_USERS.map((d) => d.id));
    const customUsers = parsed.filter((u) => !demoIds.has(u.id));
    return [...DEMO_USERS, ...customUsers];
  } catch {
    return DEMO_USERS;
  }
}

function loadCurrentUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users] = useState(loadInitialUsers);
  const [currentUser, setCurrentUser] = useState(loadCurrentUser);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  const login = ({ identifier, password }) => {
    const cleanId = (identifier || '').trim().toLowerCase();
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === cleanId ||
          (u.username && u.username.toLowerCase() === cleanId)) &&
        u.password === password
    );

    if (!matched) {
      return { ok: false, errorKey: 'authInvalidCredentials' };
    }

    const { password: _pwd, ...safeUser } = matched;
    setCurrentUser(safeUser);
    return { ok: true, user: safeUser };
  };

  const loginDemo = (role) => {
    const demo = DEMO_USERS.find((u) => u.role === role);
    if (!demo) return { ok: false };
    const { password: _pwd, ...safeUser } = demo;
    setCurrentUser(safeUser);
    return { ok: true, user: safeUser };
  };

  /**
   * Registers a new user against the backend API without storing plain-text
   * passwords on the frontend and without auto-logging in so the user is
   * redirected to the Login view.
   */
  const signup = async ({
    fullName,
    email,
    mobile,
    password,
    confirmPassword,
    role,
  }) => {
    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanMobile = String(mobile || '').trim();
    const cleanRole = String(role || '').trim().toLowerCase();

    if (!cleanName || !cleanEmail || !cleanMobile || !password || !cleanRole) {
      return {
        ok: false,
        error: 'Please fill in all required registration fields.',
        fieldErrors: {},
      };
    }

    const result = await registerUser({
      fullName: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      password,
      confirmPassword,
      role: cleanRole,
    });

    return result;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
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
