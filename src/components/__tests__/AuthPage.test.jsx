import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AuthPage from '../AuthPage';

function AuthHarness() {
  const { currentUser } = useAuth();
  if (currentUser) {
    return (
      <div data-testid="logged-in-summary">
        {currentUser.fullName} ({currentUser.role})
      </div>
    );
  }
  return <AuthPage lang="en" onLangChange={() => {}} />;
}

describe('AuthPage & AuthContext integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('toggles show/hide password on both login and registration forms', () => {
    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>
    );

    const loginPwd = screen.getByLabelText(/^Password$/i);
    expect(loginPwd).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /show login password/i }));
    expect(loginPwd).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));

    const regPwd = screen.getByLabelText(/^Password$/i);
    const confirmPwd = screen.getByLabelText(/^Confirm Password$/i);
    expect(regPwd).toHaveAttribute('type', 'password');
    expect(confirmPwd).toHaveAttribute('type', 'password');

    fireEvent.click(
      screen.getByRole('button', { name: /show registration password/i })
    );
    fireEvent.click(
      screen.getByRole('button', { name: /show confirm password/i })
    );
    expect(regPwd).toHaveAttribute('type', 'text');
    expect(confirmPwd).toHaveAttribute('type', 'text');
  });

  it('renders all 5 user roles and validates registration fields before calling API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));

    for (const roleName of [
      'Customer',
      'Mediator',
      'Truck Owner',
      'Driver',
      'Transport Company',
    ]) {
      expect(screen.getByRole('radio', { name: roleName })).toBeInTheDocument();
    }

    fireEvent.change(screen.getByLabelText(/^Full Name$/i), {
      target: { value: 'Kiran Transport' },
    });
    fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
      target: { value: 'kiran@transport.in' },
    });
    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '9848012345' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Password1' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'Mismatch1' },
    });

    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /passwords do not match/i
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('displays loading state and handles duplicate registration errors from backend', async () => {
    let resolveFetch;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));
    fireEvent.click(screen.getByRole('radio', { name: 'Driver' }));

    fireEvent.change(screen.getByLabelText(/^Full Name$/i), {
      target: { value: 'Nagesh Driver' },
    });
    fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
      target: { value: 'nagesh@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '9848011122' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'DriverPass1' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'DriverPass1' },
    });

    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }));

    expect(
      await screen.findByRole('button', { name: /creating account/i })
    ).toBeDisabled();

    resolveFetch({
      ok: false,
      status: 409,
      json: async () => ({
        ok: false,
        error: 'An account with this mobile number is already registered.',
        fieldErrors: {
          mobile: 'This mobile number is already registered.',
        },
      }),
    });

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(/already registered/i);
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/register',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('logs in via mobile number and updates AuthContext user state', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        message: 'Signed in successfully.',
        token: 'jwt-token-123',
        user: {
          id: 'USR-77',
          fullName: 'Venkat Truck Owner',
          email: 'venkat@fleet.in',
          mobile: '9848055667',
          role: 'truck_owner',
          dashboardRole: 'seller',
        },
      }),
    });

    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: '9848055667' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'OwnerPass9' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => {
      expect(screen.getByTestId('logged-in-summary')).toHaveTextContent(
        'Venkat Truck Owner (truck_owner)'
      );
    });
    expect(localStorage.getItem('lorrysetu_auth_token_v1')).toBe('jwt-token-123');
  });
});
