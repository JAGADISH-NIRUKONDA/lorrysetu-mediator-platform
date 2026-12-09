// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AuthPage from '../AuthPage';
import RegistrationPage from '../RegistrationPage';

function Harness() {
  const { currentUser } = useAuth();
  if (currentUser) {
    return <div data-testid="dashboard-user">{currentUser.email}</div>;
  }
  return <AuthPage lang="en" onLangChange={() => {}} />;
}

function fillValidAuthPageSignupForm() {
  fireEvent.change(screen.getByLabelText(/^Full Name$/i), {
    target: { value: 'Srinivas Transport' },
  });
  fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
    target: { value: 'srinivas@fleet.in' },
  });
  fireEvent.change(screen.getByLabelText(/mobile number/i), {
    target: { value: '9848012345' },
  });
  fireEvent.change(screen.getByLabelText(/^Password$/i), {
    target: { value: 'Lorry@2026' },
  });
  fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
    target: { value: 'Lorry@2026' },
  });
  fireEvent.click(screen.getByRole('radio', { name: 'Truck Owner' }));
}

function fillValidRegistrationPageForm() {
  fireEvent.change(screen.getByLabelText(/^Full Name$/i), {
    target: { value: 'Srinivas Transport' },
  });
  fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
    target: { value: 'srinivas@fleet.in' },
  });
  fireEvent.change(screen.getByLabelText(/mobile number/i), {
    target: { value: '9848012345' },
  });
  fireEvent.change(screen.getByLabelText(/select account role/i), {
    target: { value: 'truck_owner' },
  });
  fireEvent.change(screen.getByLabelText(/^Password$/i), {
    target: { value: 'Lorry@2026' },
  });
  fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
    target: { value: 'Lorry@2026' },
  });
}

describe('PR #54: Registration API Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('prevents duplicate submissions, shows loading state, and redirects to login on 201 success without storing plain-text passwords', async () => {
    let resolveFetch;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));
    fillValidAuthPageSignupForm();

    const submitBtn = screen.getByRole('button', { name: /^create account$/i });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn); // rapid second click must be ignored

    expect(
      await screen.findByRole('button', { name: /creating account/i })
    ).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/register',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Srinivas Transport',
          email: 'srinivas@fleet.in',
          mobile: '9848012345',
          password: 'Lorry@2026',
          confirmPassword: 'Lorry@2026',
          role: 'truck_owner',
        }),
      })
    );

    resolveFetch({
      ok: true,
      status: 201,
      json: async () => ({
        ok: true,
        message: 'Registration successful! Please sign in.',
        user: {
          id: 'USR-555',
          fullName: 'Srinivas Transport',
          email: 'srinivas@fleet.in',
          mobile: '9848012345',
          role: 'truck_owner',
          dashboardRole: 'seller',
        },
      }),
    });

    // Redirected to Login tab with success message and email pre-filled
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /sign in/i })).toHaveAttribute(
        'aria-selected',
        'true'
      );
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      /registration successful/i
    );
    expect(screen.getByLabelText(/email address or mobile number/i)).toHaveValue(
      'srinivas@fleet.in'
    );
    expect(screen.queryByTestId('dashboard-user')).not.toBeInTheDocument();

    // Ensure no plain-text password is stored in localStorage
    expect(JSON.stringify(localStorage)).not.toContain('Lorry@2026');
  });

  it('displays backend duplicate email fieldErrors, server errors, and network error messages cleanly on AuthPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 409,
      json: async () => ({
        ok: false,
        error: 'An account with this email address is already registered.',
        fieldErrors: {
          email: 'This email address is already registered.',
        },
      }),
    });

    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));
    fillValidAuthPageSignupForm();

    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /already registered/i
    );
    expect(document.getElementById('signup-email-error')).toHaveTextContent(
      /this email address is already registered/i
    );
    expect(screen.getByRole('tab', { name: /create account/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Server 500 error case
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => {
        throw new SyntaxError('Bad gateway');
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/server error/i);

    // Network error case
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      new TypeError('Failed to fetch')
    );
    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /unable to reach the registration server/i
    );
  });

  it('integrates standalone RegistrationPage with backend API, prevents duplicate submits, and handles 409/network errors', async () => {
    let resolveFetch;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );
    const onRegisterSuccess = vi.fn();

    render(
      <AuthProvider>
        <RegistrationPage embedded onRegisterSuccess={onRegisterSuccess} />
      </AuthProvider>
    );

    fillValidRegistrationPageForm();

    const registerBtn = screen.getByRole('button', { name: /^register$/i });
    fireEvent.click(registerBtn);
    fireEvent.click(registerBtn);

    expect(
      await screen.findByRole('button', { name: /creating account/i })
    ).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveFetch({
      ok: false,
      status: 409,
      json: async () => ({
        ok: false,
        error: 'An account with this email address is already registered.',
        fieldErrors: {
          email: 'This email address is already registered.',
        },
      }),
    });

    await waitFor(() => {
      expect(document.getElementById('reg-email-error')).toHaveTextContent(
        /this email address is already registered/i
      );
    });
    expect(onRegisterSuccess).not.toHaveBeenCalled();

    // Retry with successful 201 response
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({
        ok: true,
        token: 'reg.jwt.token',
        message: 'Registration successful! Welcome to LorrySetu.',
        user: {
          id: 'USR-777',
          fullName: 'Srinivas Transport',
          email: 'srinivas@fleet.in',
          mobile: '9848012345',
          role: 'truck_owner',
          dashboardRole: 'seller',
        },
      }),
    });

    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));

    await waitFor(() => {
      expect(onRegisterSuccess).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'srinivas@fleet.in',
          role: 'truck_owner',
        })
      );
    });
    expect(JSON.stringify(localStorage)).not.toContain('Lorry@2026');
  });

  it('preserves password visibility toggles on registration form', () => {
    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));
    const pwdInput = screen.getByLabelText(/^Password$/i);
    const confirmInput = screen.getByLabelText(/^Confirm Password$/i);

    expect(pwdInput).toHaveAttribute('type', 'password');
    expect(confirmInput).toHaveAttribute('type', 'password');

    fireEvent.click(
      screen.getByRole('button', { name: /^Show registration password$/i })
    );
    expect(pwdInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'password');

    fireEvent.click(
      screen.getByRole('button', { name: /^Show confirm password$/i })
    );
    expect(confirmInput).toHaveAttribute('type', 'text');
  });
});
