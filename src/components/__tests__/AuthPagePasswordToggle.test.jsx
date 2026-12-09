// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AuthPage from '../AuthPage';
import RegistrationPage from '../RegistrationPage';

function TestAuthShell() {
  const { currentUser } = useAuth();
  if (currentUser) {
    return <div data-testid="registered-user">{currentUser.email}</div>;
  }
  return <AuthPage lang="en" onLangChange={() => {}} />;
}

describe('PR #53: Password & Confirm Password Visibility Toggles', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('toggles Password and Confirm Password types independently on AuthPage without submitting the form', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    // Switch to Registration tab
    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));

    const passwordInput = screen.getByLabelText(/^Password$/i);
    const confirmInput = screen.getByLabelText(/^Confirm Password$/i);
    const togglePasswordBtn = screen.getByRole('button', {
      name: /^Show registration password$/i,
    });
    const toggleConfirmBtn = screen.getByRole('button', {
      name: /^Show confirm password$/i,
    });

    // Both start masked and toggle buttons have type="button" and aria-controls
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmInput).toHaveAttribute('type', 'password');
    expect(togglePasswordBtn).toHaveAttribute('type', 'button');
    expect(toggleConfirmBtn).toHaveAttribute('type', 'button');
    expect(togglePasswordBtn).toHaveAttribute('aria-pressed', 'false');
    expect(toggleConfirmBtn).toHaveAttribute('aria-pressed', 'false');
    expect(togglePasswordBtn).toHaveAttribute('aria-controls', 'signup-password');
    expect(toggleConfirmBtn).toHaveAttribute('aria-controls', 'signup-confirm-password');

    // Show Password only — Confirm Password remains masked
    fireEvent.click(togglePasswordBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'password');
    expect(
      screen.getByRole('button', { name: /^Hide registration password$/i })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(fetchSpy).not.toHaveBeenCalled();

    // Show Confirm Password independently — both are visible
    fireEvent.click(toggleConfirmBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'text');
    expect(
      screen.getByRole('button', { name: /^Hide confirm password$/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Hide Password only — Confirm Password remains visible
    fireEvent.click(
      screen.getByRole('button', { name: /^Hide registration password$/i })
    );
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmInput).toHaveAttribute('type', 'text');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('toggles Password and Confirm Password independently on RegistrationPage with aria-controls', () => {
    render(
      <AuthProvider>
        <RegistrationPage embedded />
      </AuthProvider>
    );

    const pwd = screen.getByLabelText(/^Password$/i);
    const confirm = screen.getByLabelText(/^Confirm Password$/i);
    const togglePwd = screen.getByRole('button', { name: /^Show password$/i });
    const toggleConfirm = screen.getByRole('button', {
      name: /^Show confirm password$/i,
    });

    expect(togglePwd).toHaveAttribute('type', 'button');
    expect(toggleConfirm).toHaveAttribute('type', 'button');
    expect(togglePwd).toHaveAttribute('aria-controls', 'reg-password');
    expect(toggleConfirm).toHaveAttribute('aria-controls', 'reg-confirm-password');

    fireEvent.click(togglePwd);
    expect(pwd).toHaveAttribute('type', 'text');
    expect(confirm).toHaveAttribute('type', 'password');

    fireEvent.click(toggleConfirm);
    expect(pwd).toHaveAttribute('type', 'text');
    expect(confirm).toHaveAttribute('type', 'text');
  });

  it('preserves registration validation and rejects mismatched Confirm Password before calling API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({
        ok: true,
        token: 'jwt-toggle-reg',
        user: {
          id: 'USR-REG-53',
          fullName: 'Ravi Logistics',
          email: 'ravi_new@fleet.in',
          mobile: '9848012345',
          role: 'customer',
          dashboardRole: 'buyer',
        },
      }),
    });

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));

    fireEvent.change(screen.getByLabelText(/^Full Name$/i), {
      target: { value: 'Ravi Logistics' },
    });
    fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
      target: { value: 'ravi_new@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '9848012345' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Secret123' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'Mismatch123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/passwords do not match/i);
    expect(fetchSpy).not.toHaveBeenCalled();

    // Fix confirm password and submit cleanly
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'Secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }));

    await waitFor(() => {
      expect(screen.getByTestId('registered-user')).toHaveTextContent(
        'ravi_new@fleet.in'
      );
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
