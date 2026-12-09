// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';
import ForgotPasswordPage from '../ForgotPasswordPage';
import ResetPasswordPage from '../ResetPasswordPage';

describe('PR #60: Forgot Password & Reset Password UI Flow', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('navigates from login page Forgot Password link to /forgot-password and back to /login', async () => {
    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('link', { name: /forgot password\?/i }));

    expect(
      await screen.findByRole('heading', { name: /reset your password/i })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/forgot-password');

    fireEvent.click(screen.getByRole('button', { name: /back to sign in/i }));
    expect(
      await screen.findByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  it('validates ForgotPasswordPage email, prevents duplicate submissions, shows generic success, and surfaces backend errors', async () => {
    let resolveReq;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveReq = resolve;
        })
    );

    render(<ForgotPasswordPage lang="en" onBackToLogin={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));
    expect(document.getElementById('forgot-email-error')).toHaveTextContent(
      /please enter your email address/i
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    const emailInput = screen.getByLabelText(/^Email Address$/i);
    fireEvent.change(emailInput, { target: { value: 'bad-email' } });
    expect(document.getElementById('forgot-email-error')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));
    expect(document.getElementById('forgot-email-error')).toHaveTextContent(
      /valid email address/i
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.change(emailInput, { target: { value: 'owner@fleet.in' } });
    const submitBtn = screen.getByRole('button', { name: /send reset link/i });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);

    expect(
      await screen.findByRole('button', { name: /sending reset link/i })
    ).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveReq({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        message: 'If an account matches this email address, password reset instructions have been sent.',
      }),
    });

    expect(await screen.findByRole('status')).toHaveTextContent(
      /if an account matches this email address/i
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({
        ok: false,
        error: 'Password reset email delivery is not configured on this server.',
      }),
    });

    fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/not configured/i);
  });

  it('validates ResetPasswordPage strength/confirmation, toggles visibility independently, and submits token + new password', async () => {
    window.history.replaceState(null, '', '/reset-password?token=' + 'c'.repeat(64));

    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    expect(
      await screen.findByRole('heading', { name: /create new password/i })
    ).toBeInTheDocument();

    const newPwd = screen.getByLabelText(/^New Password$/i);
    const confirmPwd = screen.getByLabelText(/^Confirm New Password$/i);
    const toggleNew = screen.getByRole('button', { name: /^show new password$/i });
    const toggleConfirm = screen.getByRole('button', {
      name: /^show confirm password$/i,
    });

    expect(newPwd).toHaveAttribute('type', 'password');
    expect(confirmPwd).toHaveAttribute('type', 'password');

    fireEvent.click(toggleNew);
    expect(newPwd).toHaveAttribute('type', 'text');
    expect(confirmPwd).toHaveAttribute('type', 'password');

    fireEvent.click(toggleConfirm);
    expect(confirmPwd).toHaveAttribute('type', 'text');

    // Weak + mismatched password blocked before fetch
    fireEvent.change(newPwd, { target: { value: 'weakpass' } });
    fireEvent.change(confirmPwd, { target: { value: 'different' } });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    expect(document.getElementById('reset-password-error')).toHaveTextContent(
      /uppercase/i
    );
    expect(document.getElementById('reset-confirm-password-error')).toHaveTextContent(
      /passwords do not match/i
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    // Valid strong password clears errors and submits to /api/auth/reset-password
    fireEvent.change(newPwd, { target: { value: 'Reset@2026' } });
    fireEvent.change(confirmPwd, { target: { value: 'Reset@2026' } });
    expect(document.getElementById('reset-password-error')).not.toBeInTheDocument();
    expect(
      document.getElementById('reset-confirm-password-error')
    ).not.toBeInTheDocument();

    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        message: 'Your password has been reset successfully.',
      }),
    });

    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      /password has been reset successfully/i
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/reset-password',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          token: 'c'.repeat(64),
          password: 'Reset@2026',
          confirmPassword: 'Reset@2026',
        }),
      })
    );
    expect(newPwd).toHaveValue('');
    expect(confirmPwd).toHaveValue('');
  });

  it('shows clear alert on ResetPasswordPage when reset token query parameter is missing', () => {
    render(
      <ResetPasswordPage
        lang="en"
        initialToken=""
        onBackToLogin={() => {}}
        onRequestNewReset={() => {}}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/missing or incomplete/i);
    expect(screen.getByRole('button', { name: /update password/i })).toBeDisabled();
  });

  it('validates empty fields, tracks password strength progress, handles loading/API error states, and supports TE/HI translations', async () => {
    let resolveReset;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveReset = resolve;
        })
    );
    const onBackToLogin = vi.fn();

    const { rerender } = render(
      <ResetPasswordPage
        lang="en"
        initialToken={'d'.repeat(64)}
        onBackToLogin={onBackToLogin}
      />
    );

    const newPwd = screen.getByLabelText(/^New Password$/i);
    const confirmPwd = screen.getByLabelText(/^Confirm New Password$/i);
    const submitBtn = screen.getByRole('button', { name: /update password/i });

    // Initial strength indicator
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByTestId('reset-password-strength-label')).toHaveTextContent(
      /not entered/i
    );

    // Empty password validation blocks submit & focuses password field
    fireEvent.click(submitBtn);
    expect(document.getElementById('reset-password-error')).toHaveTextContent(
      /password is required/i
    );
    expect(document.getElementById('reset-confirm-password-error')).toHaveTextContent(
      /please confirm your password/i
    );
    expect(document.activeElement).toBe(newPwd);
    expect(fetchSpy).not.toHaveBeenCalled();

    // Weak -> Good -> Strong strength progression + live match cue
    fireEvent.change(newPwd, { target: { value: 'abc' } });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByTestId('reset-password-strength-label')).toHaveTextContent(
      /weak/i
    );

    fireEvent.change(newPwd, { target: { value: 'Reset123' } });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '4');
    expect(screen.getByTestId('reset-password-strength-label')).toHaveTextContent(
      /good/i
    );

    fireEvent.change(newPwd, { target: { value: 'Reset@2026' } });
    fireEvent.change(confirmPwd, { target: { value: 'Reset@2026' } });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '5');
    expect(screen.getByTestId('reset-password-strength-label')).toHaveTextContent(
      /strong/i
    );
    expect(screen.getByText(/passwords match/i)).toBeInTheDocument();

    // Loading state + API error feedback
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);
    const loadingBtn = await screen.findByRole('button', {
      name: /updating password/i,
    });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveReset({
      ok: false,
      status: 400,
      json: async () => ({
        ok: false,
        error: 'This password reset link has expired. Please request a new one.',
      }),
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/expired/i);
    expect(screen.getByRole('button', { name: /update password/i })).not.toBeDisabled();

    // Back to Sign In navigation
    fireEvent.click(screen.getByRole('button', { name: /back to sign in/i }));
    expect(onBackToLogin).toHaveBeenCalledTimes(1);

    // Telugu and Hindi localization
    rerender(
      <ResetPasswordPage
        lang="te"
        initialToken={'d'.repeat(64)}
        onBackToLogin={onBackToLogin}
      />
    );
    expect(
      screen.getByRole('heading', { name: /కొత్త పాస్‌వర్డ్ సృష్టించండి/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /పాస్‌వర్డ్ అప్‌డేట్ చేయండి/i })
    ).toBeInTheDocument();

    rerender(
      <ResetPasswordPage
        lang="hi"
        initialToken={'d'.repeat(64)}
        onBackToLogin={onBackToLogin}
      />
    );
    expect(
      screen.getByRole('heading', { name: /नया पासवर्ड बनाएं/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /पासवर्ड अपडेट करें/i })
    ).toBeInTheDocument();
  });
});
