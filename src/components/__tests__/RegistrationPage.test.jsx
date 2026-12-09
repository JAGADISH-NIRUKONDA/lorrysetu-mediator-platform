// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '../../context/AuthContext';
import RegistrationPage from '../RegistrationPage';

describe('PR #51: RegistrationPage UI & Backend Signup Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('renders all registration fields, 5 roles dropdown, password toggles, and Login link', () => {
    const onSwitchToLogin = vi.fn();

    render(
      <AuthProvider>
        <RegistrationPage onSwitchToLogin={onSwitchToLogin} />
      </AuthProvider>
    );

    expect(screen.getByLabelText(/^Full Name$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email Address$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/mobile number/i)).toBeInTheDocument();

    const roleSelect = screen.getByLabelText(/select account role/i);
    expect(roleSelect).toBeInTheDocument();
    expect(Array.from(roleSelect.options).map((o) => o.value)).toEqual([
      'customer',
      'mediator',
      'truck_owner',
      'driver',
      'transport_company',
    ]);

    const pwd = screen.getByLabelText(/^Password$/i);
    const confirm = screen.getByLabelText(/^Confirm Password$/i);
    expect(pwd).toHaveAttribute('type', 'password');
    expect(confirm).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /^Show password$/i }));
    expect(pwd).toHaveAttribute('type', 'text');
    expect(confirm).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /^Show confirm password$/i }));
    expect(confirm).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(onSwitchToLogin).toHaveBeenCalledTimes(1);
  });

  it('prevents submission on invalid inputs, clears errors when corrected, and submits with valid data', async () => {
    const onRegisterSuccess = vi.fn();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({
        ok: true,
        token: 'reg.jwt.token',
        user: {
          id: 'USR-REG-51',
          fullName: 'Srinivas Transport',
          email: 'srinivas@fleet.in',
          mobile: '9848012345',
          role: 'truck_owner',
          dashboardRole: 'seller',
        },
      }),
    });

    render(
      <AuthProvider>
        <RegistrationPage embedded onRegisterSuccess={onRegisterSuccess} />
      </AuthProvider>
    );

    // Submitting invalid form blocks API call and displays inline field errors
    fireEvent.change(screen.getByLabelText(/^Full Name$/i), {
      target: { value: 'Jo' },
    });
    fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
      target: { value: 'bad-email' },
    });
    fireEvent.change(screen.getByLabelText(/mobile number/i), {
      target: { value: '12345' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Password1' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'Mismatch' },
    });

    fireEvent.click(screen.getByRole('button', { name: /^register$/i }));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.getElementById('reg-fullname-error')).toHaveTextContent(
      /at least 3 characters/i
    );
    expect(document.getElementById('reg-email-error')).toHaveTextContent(
      /valid email address/i
    );
    expect(document.getElementById('reg-mobile-error')).toHaveTextContent(
      /10-digit Indian mobile/i
    );
    expect(document.getElementById('reg-password-error')).toHaveTextContent(
      /1 uppercase, 1 lowercase, 1 number, and 1 special character/i
    );
    expect(document.getElementById('reg-confirm-password-error')).toHaveTextContent(
      /passwords do not match/i
    );

    // Correct inputs and clear errors before valid submit
    fireEvent.change(screen.getByLabelText(/^Full Name$/i), {
      target: { value: 'Srinivas Transport' },
    });
    expect(document.getElementById('reg-fullname-error')).not.toBeInTheDocument();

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
      target: { value: 'Password@1' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'Password@1' },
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
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/register',
      expect.objectContaining({ method: 'POST' })
    );
  });
});
