// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AUTH_TOKEN_KEY, AuthProvider, CURRENT_USER_KEY } from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';
import ProtectedRoute from '../ProtectedRoute';

function renderAppAt(pathname) {
  window.history.replaceState(null, '', pathname);
  return render(
    <AuthProvider>
      <MediatorProvider>
        <App />
      </MediatorProvider>
    </AuthProvider>
  );
}

function getLoginSubmitButton() {
  const submitBtn = screen
    .getAllByRole('button', { name: /^(sign in|signing in\.\.\.)$/i })
    .find((btn) => btn.getAttribute('type') === 'submit');
  if (!submitBtn) {
    throw new Error('Login submit button not found');
  }
  return submitBtn;
}

describe('Feature 11: Protected Routes & Session Restoration', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
    cleanup();
  });

  it('redirects unauthenticated users from protected URLs to /login and returns to requested page after login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        token: 'jwt-seller-redirect',
        user: {
          id: 'USR-SELL-1',
          fullName: 'Sri Sai Roadlines',
          email: 'seller@fleet.in',
          role: 'truck_owner',
          dashboardRole: 'seller',
        },
      }),
    });

    renderAppAt('/seller/new');

    await waitFor(() => {
      expect(window.location.pathname).toBe('/login');
      expect(window.location.search).toBe('?redirect=%2Fseller%2Fnew');
    });
    expect(getLoginSubmitButton()).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: 'seller@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Password1' },
    });
    fireEvent.click(getLoginSubmitButton());

    await waitFor(() => {
      expect(window.location.pathname).toBe('/seller/new');
      expect(screen.getByText(/try sample rc:/i)).toBeInTheDocument();
    });
  });

  it('shows session verification loader on refresh and restores valid session cleanly', async () => {
    localStorage.setItem(AUTH_TOKEN_KEY, 'valid.session.jwt');
    localStorage.setItem(
      CURRENT_USER_KEY,
      JSON.stringify({
        id: 'USR-MED-1',
        fullName: 'Jagadish Rao',
        role: 'mediator',
      })
    );

    let resolveMe;
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      if (String(url).includes('/api/auth/me')) {
        return new Promise((resolve) => {
          resolveMe = resolve;
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    renderAppAt('/mediator/admin');

    // While /api/auth/me is pending, displays loading indicator & never exposes dashboard
    expect(screen.getByRole('status')).toHaveTextContent(/verifying your session/i);
    expect(screen.queryByText(/mediator control center/i)).not.toBeInTheDocument();

    resolveMe({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        user: {
          id: 'USR-MED-1',
          fullName: 'Jagadish Rao',
          email: 'mediator@fleet.in',
          role: 'mediator',
          dashboardRole: 'mediator',
        },
      }),
    });

    await waitFor(() => {
      expect(screen.getByText(/mediator control center/i)).toBeInTheDocument();
      expect(window.location.pathname).toBe('/mediator/admin');
    });
  });

  it('clears expired session, redirects to /login, and displays session expiry notice', async () => {
    localStorage.setItem(AUTH_TOKEN_KEY, 'expired.jwt.token');
    localStorage.setItem(
      CURRENT_USER_KEY,
      JSON.stringify({
        id: 'USR-CUST-1',
        fullName: 'Ravi Kumar',
        role: 'customer',
      })
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ ok: false, error: 'Token expired' }),
    });

    renderAppAt('/dashboard');

    await waitFor(() => {
      expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
      expect(localStorage.getItem(CURRENT_USER_KEY)).toBeNull();
      expect(window.location.pathname).toBe('/login');
      expect(screen.getByRole('alert')).toHaveTextContent(/session has expired/i);
    });
    expect(screen.queryByText(/welcome back, shipper/i)).not.toBeInTheDocument();
  });

  it('enforces role restrictions on ProtectedRoute and renders public /register and 404 pages without loops', async () => {
    // Public /register renders registration page cleanly
    const { unmount } = renderAppAt('/register');
    expect(
      screen.getByRole('button', { name: /^create account$/i })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/register');
    unmount();

    // Unknown route renders 404 page without redirect loop
    const notFoundMount = renderAppAt('/some-nonexistent-page');
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/some-nonexistent-page');
    notFoundMount.unmount();

    // Authenticated buyer blocked from mediator-only ProtectedRoute
    localStorage.setItem(AUTH_TOKEN_KEY, 'buyer.valid.jwt');
    localStorage.setItem(
      CURRENT_USER_KEY,
      JSON.stringify({ id: 'USR-BUYER', fullName: 'Buyer', role: 'customer' })
    );
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        user: {
          id: 'USR-BUYER',
          fullName: 'Buyer',
          role: 'customer',
          dashboardRole: 'buyer',
        },
      }),
    });

    const onFallback = vi.fn();
    render(
      <AuthProvider>
        <ProtectedRoute
          allowedRoles={['mediator']}
          requestedPath="/mediator/admin"
          onNavigateFallback={onFallback}
        >
          <div data-testid="secret-admin">Mediator Secret</div>
        </ProtectedRoute>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/access restricted/i)).toBeInTheDocument();
    });
    expect(screen.queryByTestId('secret-admin')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /go to my dashboard/i }));
    expect(onFallback).toHaveBeenCalledTimes(1);
  });
});
