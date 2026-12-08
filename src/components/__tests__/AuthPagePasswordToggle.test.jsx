// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AuthPage from '../AuthPage';

function TestAuthShell() {
  const { currentUser } = useAuth();
  if (currentUser) {
    return <div data-testid="registered-user">{currentUser.email}</div>;
  }
  return <AuthPage lang="en" onLangChange={() => {}} />;
}

describe('AuthPage Registration Password & Confirm Password Visibility Toggles', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('toggles Password and Confirm Password types independently without submitting the form', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    // Switch to Registration view
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    const passwordInput = screen.getByLabelText(/^Password$/i);
    const confirmInput = screen.getByLabelText(/^Confirm Password$/i);
    const togglePasswordBtn = screen.getByRole('button', {
      name: /^Show password$/i,
    });
    const toggleConfirmBtn = screen.getByRole('button', {
      name: /^Show confirm password$/i,
    });

    // Both start masked and toggle buttons have type="button"
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmInput).toHaveAttribute('type', 'password');
    expect(togglePasswordBtn).toHaveAttribute('type', 'button');
    expect(toggleConfirmBtn).toHaveAttribute('type', 'button');
    expect(togglePasswordBtn).toHaveAttribute('aria-pressed', 'false');
    expect(toggleConfirmBtn).toHaveAttribute('aria-pressed', 'false');

    // Show Password only — Confirm Password remains masked
    fireEvent.click(togglePasswordBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'password');
    expect(
      screen.getByRole('button', { name: /^Hide password$/i })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByTestId('registered-user')).not.toBeInTheDocument();

    // Show Confirm Password independently — both are visible
    fireEvent.click(toggleConfirmBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'text');
    expect(
      screen.getByRole('button', { name: /^Hide confirm password$/i })
    ).toHaveAttribute('aria-pressed', 'true');

    // Hide Password only — Confirm Password remains visible
    fireEvent.click(screen.getByRole('button', { name: /^Hide password$/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmInput).toHaveAttribute('type', 'text');
    expect(screen.queryByTestId('registered-user')).not.toBeInTheDocument();
  });

  it('preserves registration validation and rejects mismatched Confirm Password', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    fireEvent.change(screen.getByPlaceholderText(/Srinivas Transport/i), {
      target: { value: 'Ravi Logistics' },
    });
    fireEvent.change(screen.getByPlaceholderText(/srinivas_fleet/i), {
      target: { value: 'ravi_logistics' },
    });
    fireEvent.change(screen.getByPlaceholderText(/name@fleet\.in/i), {
      target: { value: 'ravi_new@fleet.in' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'secret123' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'mismatch123' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /create account & sign in/i })
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/passwords do not match/i);
    expect(screen.queryByTestId('registered-user')).not.toBeInTheDocument();

    // Fix confirm password and submit cleanly
    fireEvent.change(screen.getByLabelText(/^Confirm Password$/i), {
      target: { value: 'secret123' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /create account & sign in/i })
    );

    expect(screen.getByTestId('registered-user')).toHaveTextContent(
      'ravi_new@fleet.in'
    );
  });
});
