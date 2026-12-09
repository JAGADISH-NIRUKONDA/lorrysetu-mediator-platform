// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AUTH_TOKEN_KEY, AuthProvider, CURRENT_USER_KEY } from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';

function renderWithProviders() {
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

describe('Login API Integration, Security & Role-Based Dashboard Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('prevents duplicate login submissions, shows loading state, stores JWT, and routes buyer/customer to Shipper Dashboard', async () => {
    let resolveLogin;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      if (String(url).includes('/api/auth/login')) {
        return new Promise((resolve) => {
          resolveLogin = resolve;
        });
      }
      if (String(url).includes('/api/auth/me')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            user: {
              id: 'USR-CUST-1',
              fullName: 'Ravi Kumar Fleet',
              email: 'buyer@fleet.in',
              role: 'customer',
              dashboardRole: 'buyer',
            },
          }),
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    renderWithProviders();

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: 'buyer@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Password1' },
    });

    // Rapid double submission while in-flight triggers only one API request
    fireEvent.click(getLoginSubmitButton());
    fireEvent.click(getLoginSubmitButton());

    const loadingBtn = getLoginSubmitButton();
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    expect(loadingBtn).toHaveTextContent(/signing in\.\.\./i);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveLogin({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        token: 'jwt-customer-token',
        user: {
          id: 'USR-CUST-1',
          fullName: 'Ravi Kumar Fleet',
          email: 'buyer@fleet.in',
          role: 'customer',
          dashboardRole: 'buyer',
        },
      }),
    });

    await waitFor(() => {
      expect(screen.getAllByText(/ravi kumar fleet/i).length).toBeGreaterThan(0);
    });

    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe('jwt-customer-token');
    const storedUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    expect(storedUser.role).toBe('customer');
    expect(storedUser.password).toBeUndefined();
    expect(storedUser.password_hash).toBeUndefined();
  });

  it('routes truck_owner/seller and mediator roles to their respective authorized dashboards', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, init) => {
      if (String(url).includes('/api/auth/login')) {
        const body = JSON.parse(init.body);
        if (body.identifier === 'seller@fleet.in') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              ok: true,
              token: 'jwt-seller-token',
              user: {
                id: 'USR-SELL-1',
                fullName: 'Sri Sai Roadlines',
                email: 'seller@fleet.in',
                role: 'truck_owner',
                dashboardRole: 'seller',
              },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            token: 'jwt-mediator-token',
            user: {
              id: 'USR-MED-1',
              fullName: 'Jagadish Rao',
              email: 'mediator@fleet.in',
              role: 'mediator',
              dashboardRole: 'mediator',
            },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          user: {
            id: 'USR-CHECK',
            fullName: 'Verified User',
            role: init?.headers?.Authorization?.includes('mediator')
              ? 'mediator'
              : 'truck_owner',
          },
        }),
      });
    });

    const { unmount } = renderWithProviders();

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: 'seller@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Password1' },
    });
    fireEvent.click(getLoginSubmitButton());

    await waitFor(() => {
      expect(screen.getByText(/my listed lorries & buyer offers/i)).toBeInTheDocument();
    });

    unmount();
    localStorage.clear();

    renderWithProviders();

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: 'mediator@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Password1' },
    });
    fireEvent.click(getLoginSubmitButton());

    await waitFor(() => {
      expect(screen.getByText(/mediator control center/i)).toBeInTheDocument();
    });
  });

  it('displays invalid credentials and network/server errors without authenticating', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          ok: false,
          error: 'Invalid email address or password.',
        }),
      })
      .mockRejectedValueOnce(new TypeError('Network failure'));

    renderWithProviders();

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: 'buyer@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'WrongPass1' },
    });
    fireEvent.click(getLoginSubmitButton());

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /invalid email address or password\./i
      );
    });
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();

    // Retry while backend server is down -> network error shown gracefully
    fireEvent.click(getLoginSubmitButton());

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /unable to reach the authentication server/i
      );
    });
    expect(localStorage.getItem(CURRENT_USER_KEY)).toBeNull();
  });

  it('blocks unauthorized users without a valid JWT from accessing protected dashboards', async () => {
    // Seed cached user profile WITHOUT JWT token -> must stay on AuthPage
    localStorage.setItem(
      CURRENT_USER_KEY,
      JSON.stringify({
        id: 'USR-FAKE',
        fullName: 'Tampered Mediator',
        role: 'mediator',
        dashboardRole: 'mediator',
      })
    );

    renderWithProviders();

    expect(screen.queryByText(/mediator control center/i)).not.toBeInTheDocument();
    expect(getLoginSubmitButton()).toBeInTheDocument();
    cleanup();

    // Expired/rejected JWT on /api/auth/me must log user out cleanly
    localStorage.setItem(AUTH_TOKEN_KEY, 'expired.jwt.token');
    localStorage.setItem(
      CURRENT_USER_KEY,
      JSON.stringify({
        id: 'USR-EXPIRED',
        fullName: 'Expired Mediator',
        role: 'mediator',
        dashboardRole: 'mediator',
      })
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ ok: false, error: 'Session expired' }),
    });

    renderWithProviders();

    await waitFor(() => {
      expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    });
    expect(screen.queryByText(/mediator control center/i)).not.toBeInTheDocument();
    expect(getLoginSubmitButton()).toBeInTheDocument();
  });
});
