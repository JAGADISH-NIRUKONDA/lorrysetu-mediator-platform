// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ChangePasswordPage from '../ChangePasswordPage';
import { AUTH_TOKEN_KEY, AuthProvider, CURRENT_USER_KEY } from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';
import { isRoleAllowedForPath, pathForTab, resolveRoute } from '../../utils/protectedRoutes';

describe('PR #65: Change Password UI in Account Settings', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('validates empty fields on submit and clears each field error when edited', () => {
    const onSubmit = vi.fn();
    render(<ChangePasswordPage lang="en" onSubmitChangePassword={onSubmit} />);

    fireEvent.click(screen.getByTestId('change-password-submit-btn'));

    expect(document.getElementById('change-current-password-error')).toHaveTextContent(
      /current password is required/i
    );
    expect(document.getElementById('change-new-password-error')).toHaveTextContent(
      /new password is required/i
    );
    expect(document.getElementById('change-confirm-password-error')).toHaveTextContent(
      /please confirm your new password/i
    );
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^current password$/i), {
      target: { value: 'OldPass@123' },
    });
    expect(document.getElementById('change-current-password-error')).toBeNull();

    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'NewPass@123' },
    });
    expect(document.getElementById('change-new-password-error')).toBeNull();

    fireEvent.change(screen.getByLabelText(/^confirm new password$/i), {
      target: { value: 'NewPass@123' },
    });
    expect(document.getElementById('change-confirm-password-error')).toBeNull();
  });

  it('rejects weak passwords, same-as-current new password, and mismatched confirmation', () => {
    const onSubmit = vi.fn();
    render(<ChangePasswordPage lang="en" onSubmitChangePassword={onSubmit} />);

    const currentInput = screen.getByLabelText(/^current password$/i);
    const newInput = screen.getByLabelText(/^new password$/i);
    const confirmInput = screen.getByLabelText(/^confirm new password$/i);

    fireEvent.change(currentInput, { target: { value: 'SamePass@123' } });
    fireEvent.change(newInput, { target: { value: 'SamePass@123' } });
    fireEvent.change(confirmInput, { target: { value: 'Different@123' } });

    fireEvent.click(screen.getByTestId('change-password-submit-btn'));

    expect(document.getElementById('change-new-password-error')).toHaveTextContent(
      /new password must be different from your current password/i
    );
    expect(document.getElementById('change-confirm-password-error')).toHaveTextContent(
      /passwords do not match/i
    );
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(newInput, { target: { value: 'StrongNew@123' } });
    fireEvent.change(confirmInput, { target: { value: 'StrongNew@123' } });
    expect(screen.getByTestId('change-password-match-success')).toHaveTextContent(
      /passwords match/i
    );
  });

  it('toggles password visibility independently across all 3 fields without submitting', () => {
    const onSubmit = vi.fn();
    render(<ChangePasswordPage lang="en" onSubmitChangePassword={onSubmit} />);

    const currentInput = screen.getByLabelText(/^current password$/i);
    const newInput = screen.getByLabelText(/^new password$/i);
    const confirmInput = screen.getByLabelText(/^confirm new password$/i);

    const toggleCurrent = screen.getByTestId('toggle-current-password-btn');
    const toggleNew = screen.getByTestId('toggle-new-password-btn');
    const toggleConfirm = screen.getByTestId('toggle-confirm-password-btn');

    expect(currentInput).toHaveAttribute('type', 'password');
    expect(newInput).toHaveAttribute('type', 'password');
    expect(confirmInput).toHaveAttribute('type', 'password');

    fireEvent.click(toggleCurrent);
    expect(currentInput).toHaveAttribute('type', 'text');
    expect(newInput).toHaveAttribute('type', 'password');
    expect(confirmInput).toHaveAttribute('type', 'password');
    expect(toggleCurrent).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(toggleNew);
    expect(newInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'password');

    fireEvent.click(toggleConfirm);
    expect(confirmInput).toHaveAttribute('type', 'text');

    fireEvent.click(toggleNew);
    expect(newInput).toHaveAttribute('type', 'password');
    expect(currentInput).toHaveAttribute('type', 'text');
    expect(confirmInput).toHaveAttribute('type', 'text');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('updates password strength indicator as complexity increases', () => {
    render(<ChangePasswordPage lang="en" />);

    const newInput = screen.getByLabelText(/^new password$/i);
    const strengthLabel = screen.getByTestId('change-password-strength-label');
    const strengthBar = screen.getByTestId('change-password-strength-bar');

    expect(strengthLabel).toHaveTextContent(/not entered/i);
    expect(strengthBar).toHaveAttribute('aria-valuenow', '0');

    fireEvent.change(newInput, { target: { value: 'abc' } });
    expect(strengthLabel).toHaveTextContent(/weak/i);
    expect(strengthBar).toHaveAttribute('aria-valuenow', '25');

    fireEvent.change(newInput, { target: { value: 'abcd1234' } });
    expect(strengthLabel).toHaveTextContent(/fair/i);
    expect(strengthBar).toHaveAttribute('aria-valuenow', '50');

    fireEvent.change(newInput, { target: { value: 'Abcd1234' } });
    expect(strengthLabel).toHaveTextContent(/good/i);
    expect(strengthBar).toHaveAttribute('aria-valuenow', '75');

    fireEvent.change(newInput, { target: { value: 'Abcd@1234' } });
    expect(strengthLabel).toHaveTextContent(/strong/i);
    expect(strengthBar).toHaveAttribute('aria-valuenow', '100');
  });

  it('shows loading state, prevents duplicate submission, and renders success & error feedback', async () => {
    let resolveReq;
    const onSubmit = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveReq = resolve;
          })
      )
      .mockResolvedValueOnce({ ok: false, error: 'Current password is incorrect.' });

    render(<ChangePasswordPage lang="en" onSubmitChangePassword={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/^current password$/i), {
      target: { value: 'Current@123' },
    });
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'Updated@456' },
    });
    fireEvent.change(screen.getByLabelText(/^confirm new password$/i), {
      target: { value: 'Updated@456' },
    });

    const submitBtn = screen.getByTestId('change-password-submit-btn');
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(submitBtn).toBeDisabled();
    expect(submitBtn).toHaveTextContent(/updating password/i);
    expect(screen.getByTestId('change-password-cancel-btn')).toBeDisabled();

    resolveReq({ ok: true });

    expect(await screen.findByTestId('change-password-success')).toHaveTextContent(
      /your password has been updated successfully/i
    );
    expect(screen.getByLabelText(/^current password$/i)).toHaveValue('');
    expect(screen.getByLabelText(/^new password$/i)).toHaveValue('');
    expect(screen.getByLabelText(/^confirm new password$/i)).toHaveValue('');

    // Error state on second attempt
    fireEvent.change(screen.getByLabelText(/^current password$/i), {
      target: { value: 'Wrong@123' },
    });
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'Updated@789' },
    });
    fireEvent.change(screen.getByLabelText(/^confirm new password$/i), {
      target: { value: 'Updated@789' },
    });
    fireEvent.click(screen.getByTestId('change-password-submit-btn'));

    expect(await screen.findByTestId('change-password-error')).toHaveTextContent(
      /current password is incorrect/i
    );
  });

  it('supports Cancel reset + Back navigation and renders EN, TE, and HI translations', () => {
    const onBack = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <ChangePasswordPage lang="en" onBack={onBack} onCancel={onCancel} />
    );

    fireEvent.change(screen.getByLabelText(/^current password$/i), {
      target: { value: 'Temp@1234' },
    });
    fireEvent.click(screen.getByTestId('change-password-cancel-btn'));

    expect(screen.getByLabelText(/^current password$/i)).toHaveValue('');
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('change-password-back-btn'));
    expect(onBack).toHaveBeenCalledTimes(1);

    rerender(<ChangePasswordPage lang="te" onBack={onBack} onCancel={onCancel} />);
    expect(screen.getByRole('heading', { name: 'పాస్‌వర్డ్ మార్చండి' })).toBeInTheDocument();
    expect(screen.getByTestId('change-password-submit-btn')).toHaveTextContent(
      'పాస్‌వర్డ్ అప్‌డేట్ చేయండి'
    );

    rerender(<ChangePasswordPage lang="hi" onBack={onBack} onCancel={onCancel} />);
    expect(screen.getByRole('heading', { name: 'पासवर्ड बदलें' })).toBeInTheDocument();
    expect(screen.getByTestId('change-password-submit-btn')).toHaveTextContent(
      'पासवर्ड अपडेट करें'
    );
  });

  it('protects /settings route and allows authenticated users to open Change Password and return', async () => {
    expect(resolveRoute('/settings')).toMatchObject({
      type: 'protected',
      tab: 'account_settings',
    });
    expect(isRoleAllowedForPath('/settings', 'customer')).toBe(true);
    expect(isRoleAllowedForPath('/settings', 'truck_owner')).toBe(true);
    expect(isRoleAllowedForPath('/settings', 'mediator')).toBe(true);
    expect(pathForTab('account_settings', 'truck_owner')).toBe('/settings');

    localStorage.setItem(AUTH_TOKEN_KEY, 'valid-seller-token');
    localStorage.setItem(
      CURRENT_USER_KEY,
      JSON.stringify({
        id: 'USR-SELLER-1',
        fullName: 'Vikram Transport',
        email: 'vikram@fleet.in',
        role: 'truck_owner',
      })
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        user: {
          id: 'USR-SELLER-1',
          fullName: 'Vikram Transport',
          email: 'vikram@fleet.in',
          role: 'truck_owner',
        },
      }),
    });

    window.history.replaceState(null, '', '/seller/listings');

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    const settingsBtn = await screen.findByTestId('header-account-settings-btn');
    fireEvent.click(settingsBtn);

    expect(
      await screen.findByRole('heading', { name: /change password/i })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/settings');

    fireEvent.click(screen.getByTestId('change-password-back-btn'));
    await waitFor(() => {
      expect(window.location.pathname).toBe('/seller/listings');
    });
  });

  it('redirects unauthenticated users requesting /settings to /login', async () => {
    window.history.replaceState(null, '', '/settings');

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    expect(
      await screen.findByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });
});
