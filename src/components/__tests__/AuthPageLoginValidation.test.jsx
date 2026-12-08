// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AuthPage from '../AuthPage';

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
    .getAllByRole('button', { name: /^sign in$/i })
    .find((btn) => btn.getAttribute('type') === 'submit');
  if (!submitBtn) {
    throw new Error('Login submit button not found');
  }
  return submitBtn;
}

describe('AuthPage Login Form Validation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it('shows errors below both fields on empty submit and prevents login', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.click(getLoginSubmitButton());

    expect(screen.getByText(/please enter your email address\./i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your password\./i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email Address$/i)).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    expect(screen.getByLabelText(/^Password$/i)).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    expect(screen.queryByTestId('authenticated-user')).not.toBeInTheDocument();
  });

  it('shows invalid email error, removes errors on input correction, and handles missing password', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    const emailInput = screen.getByLabelText(/^Email Address$/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    // Invalid email + missing password
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.click(getLoginSubmitButton());

    expect(
      screen.getByText(/please enter a valid email address \(e\.g\. name@fleet\.in\)\./i)
    ).toBeInTheDocument();
    expect(screen.getByText(/please enter your password\./i)).toBeInTheDocument();
    expect(screen.queryByTestId('authenticated-user')).not.toBeInTheDocument();

    // Correct email removes email error immediately
    fireEvent.change(emailInput, { target: { value: 'buyer@example.com' } });
    expect(
      screen.queryByText(/please enter a valid email address/i)
    ).not.toBeInTheDocument();

    // Still missing password prevents submission
    fireEvent.click(getLoginSubmitButton());
    expect(screen.getByText(/please enter your password\./i)).toBeInTheDocument();
    expect(screen.queryByTestId('authenticated-user')).not.toBeInTheDocument();

    // Typing password clears password error immediately
    fireEvent.change(passwordInput, { target: { value: 'demo_pass' } });
    expect(
      screen.queryByText(/please enter your password\./i)
    ).not.toBeInTheDocument();
  });

  it('preserves password visibility toggle functionality without submitting', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    const passwordInput = screen.getByLabelText(/^Password$/i);
    const toggleBtn = screen.getByRole('button', {
      name: /toggle password visibility/i,
    });

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByTestId('authenticated-user')).not.toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('disables Login button during submission and authenticates valid input', () => {
    vi.useFakeTimers();

    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/^Email Address$/i), {
      target: { value: 'buyer@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'demo_pass' },
    });

    fireEvent.click(getLoginSubmitButton());

    const loadingBtn = screen.getByRole('button', { name: /signing in\.\.\./i });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');

    act(() => {
      vi.advanceTimersByTime(160);
    });

    expect(screen.getByTestId('authenticated-user')).toHaveTextContent(
      'buyer@example.com:buyer'
    );
  });

  it('keeps signup tab working after validation errors on login form', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.click(getLoginSubmitButton());
    expect(screen.getByText(/please enter your email address\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(
      screen.getByRole('button', { name: /create account & sign in/i })
    ).toBeInTheDocument();
  });
});
