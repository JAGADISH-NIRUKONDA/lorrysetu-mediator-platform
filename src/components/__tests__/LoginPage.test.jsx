// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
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
    .getAllByRole('button', { name: /^sign in$/i })
    .find((btn) => btn.getAttribute('type') === 'submit');
  if (!submitBtn) {
    throw new Error('Login submit button not found');
  }
  return submitBtn;
}

describe('LoginPage & AuthPage Login UI', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it('renders Email Address, Password, Remember Me, Forgot Password link, Login button, and Register link', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    expect(screen.getByLabelText(/^Email Address$/i)).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText(/^Password$/i)).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText(/remember me/i)).toHaveAttribute('type', 'checkbox');
    expect(screen.getByRole('link', { name: /forgot password\?/i })).toBeInTheDocument();
    expect(getSubmitButton()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register now/i })).toBeInTheDocument();
  });

  it('shows empty and invalid field validation messages and clears them on input correction', () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(screen.getByText(/please enter your email address\./i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your password\./i)).toBeInTheDocument();

    const emailInput = screen.getByLabelText(/^Email Address$/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    expect(screen.queryByText(/please enter your email address\./i)).not.toBeInTheDocument();

    fireEvent.change(passwordInput, { target: { value: 'demo_pass' } });
    expect(screen.queryByText(/please enter your password\./i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(screen.getByText(/please enter a valid email address\./i)).toBeInTheDocument();
  });

  it('toggles password visibility via accessible button without submitting the form', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    const passwordInput = screen.getByLabelText(/^Password$/i);
    const toggleBtn = screen.getByRole('button', { name: /^show password$/i });

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleBtn).toHaveAttribute('type', 'button');
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /^hide password$/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.queryByTestId('authenticated-user')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^hide password$/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('toggles Forgot Password hint and switches to Registration form via Register link', () => {
    render(
      <AuthProvider>
        <TestAuthShell />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('link', { name: /forgot password\?/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/lorrysetu mediator desk/i);

    fireEvent.click(screen.getByRole('link', { name: /register now/i }));
    expect(
      screen.getByRole('button', { name: /create account & sign in/i })
    ).toBeInTheDocument();
  });

  it('shows loading state on submit, logs in demo buyer, and persists Remember Me email only', () => {
    vi.useFakeTimers();

    const { unmount } = render(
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
    fireEvent.click(screen.getByLabelText(/remember me/i));

    fireEvent.click(getSubmitButton());

    const loadingBtn = screen.getByRole('button', { name: /signing in\.\.\./i });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');

    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(screen.getByTestId('authenticated-user')).toHaveTextContent(
      'buyer@example.com:buyer'
    );
    expect(localStorage.getItem('lorrysetu_remembered_email_v1')).toBe(
      'buyer@example.com'
    );

    unmount();

    // Verify remembered email restores cleanly on remount without storing password
    localStorage.removeItem('lorrysetu_current_user_v1');
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    expect(screen.getByLabelText(/^Email Address$/i)).toHaveValue('buyer@example.com');
    expect(screen.getByLabelText(/^Password$/i)).toHaveValue('');
    expect(screen.getByLabelText(/remember me/i)).toBeChecked();
  });

  it('displays invalid credentials error message and re-enables Login button when auth fails', () => {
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
      target: { value: 'wrongpass' },
    });

    fireEvent.click(getSubmitButton());

    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      /invalid email\/username or password/i
    );
    expect(getSubmitButton()).not.toBeDisabled();
    expect(screen.queryByTestId('authenticated-user')).not.toBeInTheDocument();
  });
});
