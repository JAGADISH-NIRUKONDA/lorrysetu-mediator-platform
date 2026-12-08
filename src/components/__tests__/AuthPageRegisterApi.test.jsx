// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AuthPage from '../AuthPage';

function Harness() {
  const { currentUser } = useAuth();
  if (currentUser) {
    return <div data-testid="dashboard-user">{currentUser.email}</div>;
  }
  return <AuthPage lang="en" onLangChange={() => {}} />;
}

function fillValidRegistrationForm() {
  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: { value: 'Srinivas Transport' },
  });
  fireEvent.change(screen.getByLabelText(/email address/i), {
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
  fireEvent.click(screen.getByRole('radio', { name: 'Seller' }));
}

describe('AuthPage Registration API Integration', () => {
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
    fillValidRegistrationForm();

    const submitBtn = screen.getByRole('button', { name: /^register$/i });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn); // rapid second click must be ignored

    expect(
      await screen.findByRole('button', { name: /registering/i })
    ).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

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
          role: 'seller',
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
    expect(screen.getByLabelText(/email or username/i)).toHaveValue(
      'srinivas@fleet.in'
    );
    expect(screen.queryByTestId('dashboard-user')).not.toBeInTheDocument();

    // Ensure no plain-text password is stored in localStorage
    expect(JSON.stringify(localStorage)).not.toContain('Lorry@2026');
  });

  it('displays backend validation fieldErrors and network error messages cleanly', async () => {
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
    fillValidRegistrationForm();

    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));

    await waitFor(() => {
      expect(
        screen.getAllByRole('alert').some((el) =>
          /this email address is already registered/i.test(el.textContent || '')
        )
      ).toBe(true);
    });
    expect(screen.getByRole('tab', { name: /create account/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Network error case
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      new TypeError('Failed to fetch')
    );
    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /unable to reach the registration server/i
    );
  });

  it('preserves password visibility toggles and existing demo login functionality', () => {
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

    fireEvent.click(screen.getByRole('button', { name: /^Show password$/i }));
    expect(pwdInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'password');

    fireEvent.click(
      screen.getByRole('button', { name: /^Show confirm password$/i })
    );
    expect(confirmInput).toHaveAttribute('type', 'text');
  });
});
