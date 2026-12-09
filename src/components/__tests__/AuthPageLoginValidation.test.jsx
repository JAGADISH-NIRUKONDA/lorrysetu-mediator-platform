// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AUTH_TOKEN_KEY, AuthProvider, useAuth } from '../../context/AuthContext';
import AuthPage from '../AuthPage';
import LoginPage from '../LoginPage';

function TestAuthShell() {
  const { currentUser } = useAuth();
  if (currentUser) {
    return (
      <div data-testid="authenticated-user">
        {currentUser.email}:{currentUser.role}
      </div>
    );
  }
  return <AuthPage lang="en" onLangChange={() => {}} />;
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

describe('PR #57: AuthPage & LoginPage Login Form Validation', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows errors below both fields on empty submit, focuses first invalid field, and never calls login API', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.click(getLoginSubmitButton());

    const identifierInput = screen.getByLabelText(/email address or mobile number/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    expect(document.getElementById('login-identifier-error')).toHaveTextContent(
      /email address or mobile number is required/i
    );
    expect(document.getElementById('login-password-error')).toHaveTextContent(
      /password is required/i
    );
    expect(identifierInput).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
    expect(document.activeElement).toBe(identifierInput);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.queryByTestId('authenticated-user')).not.toBeInTheDocument();
  });

  it('validates invalid email format, clears errors when corrected, and blocks missing password', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    const identifierInput = screen.getByLabelText(/email address or mobile number/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    // Invalid email + missing password
    fireEvent.change(identifierInput, { target: { value: 'invalid@' } });
    fireEvent.click(getLoginSubmitButton());

    expect(document.getElementById('login-identifier-error')).toHaveTextContent(
      /please enter a valid email address/i
    );
    expect(document.getElementById('login-password-error')).toHaveTextContent(
      /password is required/i
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    // Correct email clears email error immediately
    fireEvent.change(identifierInput, { target: { value: 'buyer@fleet.in' } });
    expect(document.getElementById('login-identifier-error')).not.toBeInTheDocument();

    // Still missing password blocks API submission and focuses password input
    fireEvent.click(getLoginSubmitButton());
    expect(document.getElementById('login-password-error')).toHaveTextContent(
      /password is required/i
    );
    expect(document.activeElement).toBe(passwordInput);
    expect(fetchSpy).not.toHaveBeenCalled();

    // Typing password clears password error immediately
    fireEvent.change(passwordInput, { target: { value: 'Password1' } });
    expect(document.getElementById('login-password-error')).not.toBeInTheDocument();
  });

  it('validates LoginPage email format and empty password before API call and clears errors on correction', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    fireEvent.click(getSubmitBtnHelper());

    const emailInput = screen.getByLabelText(/^Email Address$/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    expect(document.getElementById('login-email-error')).toHaveTextContent(
      /please enter your email address/i
    );
    expect(document.getElementById('login-password-error')).toHaveTextContent(
      /please enter your password/i
    );
    expect(document.activeElement).toBe(emailInput);
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.change(emailInput, { target: { value: 'bad-email' } });
    expect(document.getElementById('login-email-error')).not.toBeInTheDocument();

    fireEvent.change(passwordInput, { target: { value: 'Pass@123' } });
    expect(document.getElementById('login-password-error')).not.toBeInTheDocument();

    fireEvent.click(getSubmitBtnHelper());
    expect(document.getElementById('login-email-error')).toHaveTextContent(
      /please enter a valid email address/i
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('preserves password visibility toggle, Remember Me, Forgot Password, and Register navigation after validation errors', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.click(getLoginSubmitButton());
    expect(document.getElementById('login-identifier-error')).toBeInTheDocument();

    const passwordInput = screen.getByLabelText(/^Password$/i);
    const toggleBtn = screen.getByRole('button', {
      name: /show login password/i,
    });

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText(/remember me/i));
    expect(screen.getByLabelText(/remember me/i)).toBeChecked();

    fireEvent.click(screen.getByRole('link', { name: /forgot password\?/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/lorrysetu mediator desk/i);

    fireEvent.click(screen.getByRole('link', { name: /register now/i }));
    expect(screen.getByRole('tab', { name: /create account/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(
      screen.getByRole('button', { name: /^create account$/i })
    ).toBeInTheDocument();
  });

  it('prevents duplicate submissions, shows loading state, handles API failure, and authenticates valid login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({
        ok: false,
        error: 'Invalid email/mobile number or password.',
      }),
    });

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: 'buyer@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'WrongPass@1' },
    });

    fireEvent.click(getLoginSubmitButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /invalid email\/mobile number or password/i
    );
    expect(getLoginSubmitButton()).not.toBeDisabled();

    // Valid login with slow API verifies loading state and duplicate submit lock
    let resolveLogin;
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy.mockClear();
    fetchSpy.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );

    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'demo_pass' },
    });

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
        token: 'jwt-valid-token',
        user: {
          id: 'USR-CUST-1',
          fullName: 'Buyer Demo',
          email: 'buyer@fleet.in',
          role: 'customer',
          dashboardRole: 'buyer',
        },
      }),
    });

    await waitFor(() => {
      expect(screen.getByTestId('authenticated-user')).toHaveTextContent(
        'buyer@fleet.in:customer'
      );
    });
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe('jwt-valid-token');
  });
});

function getSubmitBtnHelper() {
  return getLoginSubmitButton();
}
