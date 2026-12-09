// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider } from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';
import ForgotPasswordPage from '../ForgotPasswordPage';

describe('PR #60: Forgot Password UI Only', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('navigates from login screen Forgot Password link to /forgot-password and back to /login', async () => {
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

  it('validates empty and malformed emails with inline errors and clears errors on correction', () => {
    const onSubmitResetRequest = vi.fn();

    render(
      <ForgotPasswordPage
        lang="en"
        onBackToLogin={() => {}}
        onSubmitResetRequest={onSubmitResetRequest}
      />
    );

    const emailInput = screen.getByLabelText(/^Email Address$/i);
    const submitBtn = screen.getByRole('button', { name: /send reset link/i });

    // Empty submit
    fireEvent.click(submitBtn);
    expect(document.getElementById('forgot-email-error')).toHaveTextContent(
      /please enter your email address/i
    );
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(document.activeElement).toBe(emailInput);
    expect(onSubmitResetRequest).not.toHaveBeenCalled();

    // Typing clears inline error
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    expect(document.getElementById('forgot-email-error')).not.toBeInTheDocument();

    // Invalid format
    fireEvent.click(submitBtn);
    expect(document.getElementById('forgot-email-error')).toHaveTextContent(
      /please enter a valid email address/i
    );
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmitResetRequest).not.toHaveBeenCalled();
  });

  it('shows loading state, prevents duplicate submits, and displays success and error UI states', async () => {
    let resolveRequest;
    const onSubmitResetRequest = vi.fn().mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        })
    );

    render(
      <ForgotPasswordPage
        lang="en"
        onBackToLogin={() => {}}
        onSubmitResetRequest={onSubmitResetRequest}
      />
    );

    const emailInput = screen.getByLabelText(/^Email Address$/i);
    const submitBtn = screen.getByRole('button', { name: /send reset link/i });

    fireEvent.change(emailInput, { target: { value: 'Owner@Fleet.in' } });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);

    const loadingBtn = await screen.findByRole('button', {
      name: /sending reset link/i,
    });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    expect(onSubmitResetRequest).toHaveBeenCalledTimes(1);
    expect(onSubmitResetRequest).toHaveBeenCalledWith('owner@fleet.in');

    resolveRequest({
      ok: true,
      message: 'If an account matches this email address, password reset instructions have been sent.',
    });

    expect(await screen.findByRole('status')).toHaveTextContent(
      /if an account matches this email address/i
    );
    expect(screen.getByRole('button', { name: /send reset link/i })).not.toBeDisabled();

    // Error state handling
    onSubmitResetRequest.mockResolvedValueOnce({
      ok: false,
      error: 'Unable to process your request right now. Please try again.',
    });

    fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /unable to process your request/i
    );
    expect(screen.getByRole('button', { name: /send reset link/i })).not.toBeDisabled();
  });

  it('supports English, Telugu, and Hindi translations cleanly and Back to Login action', () => {
    const onBackToLogin = vi.fn();
    const { rerender } = render(
      <ForgotPasswordPage lang="te" onBackToLogin={onBackToLogin} />
    );

    expect(
      screen.getByRole('heading', { name: /పాస్‌వర్డ్ మర్చిపోయారా/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /రీసెట్ లింక్ పంపండి/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /లాగిన్‌కు తిరిగి వెళ్ళండి/i }));
    expect(onBackToLogin).toHaveBeenCalledTimes(1);

    rerender(<ForgotPasswordPage lang="hi" onBackToLogin={onBackToLogin} />);
    expect(
      screen.getByRole('heading', { name: /पासवर्ड भूल गए/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /रीसेट लिंक भेजें/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /लॉगिन पर वापस जाएं/i })
    ).toBeInTheDocument();
  });
});
