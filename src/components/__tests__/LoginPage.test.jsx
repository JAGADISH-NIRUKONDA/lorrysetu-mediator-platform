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

function getSubmitButton() {
  const submitBtn = screen
    .getAllByRole('button', { name: /^(sign in|signing in\.\.\.)$/i })
    .find((btn) => btn.getAttribute('type') === 'submit');
  if (!submitBtn) {
    throw new Error('Login submit button not found');
  }
  return submitBtn;
}

describe('PR #56: LoginPage & AuthPage Responsive Login UI', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders Email Address, Password, Remember Me, Forgot Password link, Sign In button, and Register link on LoginPage & AuthPage', () => {
    const { unmount } = render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    expect(screen.getByLabelText(/^Email Address$/i)).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText(/^Password$/i)).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText(/remember me/i)).toHaveAttribute('type', 'checkbox');
    expect(screen.getByRole('link', { name: /forgot password\?/i })).toBeInTheDocument();
    expect(getSubmitButton()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register now/i })).toBeInTheDocument();

    unmount();

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email address or mobile number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText(/remember me/i)).toHaveAttribute('type', 'checkbox');
    expect(screen.getByRole('link', { name: /forgot password\?/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register now/i })).toBeInTheDocument();
  });

  it('shows empty and invalid email validation messages and clears them on input correction', () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    fireEvent.click(getSubmitButton());

    expect(screen.getByText(/please enter your email address\./i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your password\./i)).toBeInTheDocument();

    const emailInput = screen.getByLabelText(/^Email Address$/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    expect(screen.queryByText(/please enter your email address\./i)).not.toBeInTheDocument();

    fireEvent.change(passwordInput, { target: { value: 'Password@1' } });
    expect(screen.queryByText(/please enter your password\./i)).not.toBeInTheDocument();

    fireEvent.click(getSubmitButton());
    expect(screen.getByText(/please enter a valid email address\./i)).toBeInTheDocument();
  });

  it('toggles password visibility via accessible button without submitting the form', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const passwordInput = screen.getByLabelText(/^Password$/i);
    const toggleBtn = screen.getByRole('button', { name: /^show password$/i });

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleBtn).toHaveAttribute('type', 'button');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
    expect(toggleBtn).toHaveAttribute('aria-controls', 'login-password');

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /^hide password$/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /^hide password$/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('toggles Forgot Password hint and switches to Registration form via Register link on AuthPage', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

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

  it('prevents duplicate submissions, shows loading state, logs in via API, and persists Remember Me email only', async () => {
    let resolveLogin;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );

    const { unmount } = render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/email address or mobile number/i), {
      target: { value: 'buyer@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Buyer@123' },
    });
    fireEvent.click(screen.getByLabelText(/remember me/i));

    fireEvent.click(getSubmitButton());
    fireEvent.click(getSubmitButton());

    const loadingBtn = getSubmitButton();
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    expect(loadingBtn).toHaveTextContent(/signing in\.\.\./i);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveLogin({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        token: 'jwt-remember-token',
        user: {
          id: 'USR-BUYER-1',
          fullName: 'Buyer Fleet',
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

    expect(localStorage.getItem('lorrysetu_remembered_email_v1')).toBe('buyer@fleet.in');
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe('jwt-remember-token');
    expect(JSON.stringify(localStorage)).not.toContain('Buyer@123');

    unmount();

    // Verify remembered email restores cleanly on remount without storing password
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem('lorrysetu_current_user_v1');
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    expect(screen.getByLabelText(/^Email Address$/i)).toHaveValue('buyer@fleet.in');
    expect(screen.getByLabelText(/^Password$/i)).toHaveValue('');
    expect(screen.getByLabelText(/remember me/i)).toBeChecked();
  });

  it('displays API error feedback and re-enables Login button when authentication fails', async () => {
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
        <LoginPage />
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
      target: { value: 'buyer@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'WrongPass@1' },
    });

    fireEvent.click(getSubmitButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /invalid email\/mobile number or password/i
    );
    expect(getSubmitButton()).not.toBeDisabled();
  });
});
