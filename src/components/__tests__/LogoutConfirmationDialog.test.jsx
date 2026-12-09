// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import LogoutConfirmationDialog from '../LogoutConfirmationDialog';
import {
  AUTH_TOKEN_KEY,
  AuthProvider,
  CURRENT_USER_KEY,
} from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';

function mockAuthenticatedUser(role = 'truck_owner', initialPath = '/seller/listings') {
  const user =
    role === 'customer'
      ? {
          id: 'USR-BUYER-1',
          fullName: 'Ramesh Shipper',
          email: 'ramesh@shipper.in',
          role: 'customer',
        }
      : {
          id: 'USR-SELLER-1',
          fullName: 'Vikram Fleet',
          email: 'vikram@fleet.in',
          role: 'truck_owner',
        };

  localStorage.setItem(AUTH_TOKEN_KEY, 'valid-jwt-token');
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ user }),
  });

  window.history.replaceState(null, '', initialPath);
  return user;
}

describe('PR #66: Logout Confirmation Dialog UI', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('opens confirmation dialog on Header Logout click and Cancel keeps seller signed in', async () => {
    mockAuthenticatedUser('truck_owner', '/seller/listings');

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    const logoutTrigger = await screen.findByRole('button', { name: /logout/i });
    fireEvent.click(logoutTrigger);

    const dialog = await screen.findByTestId('logout-confirmation-dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText(/are you sure you want to log out\?/i)).toBeInTheDocument();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe('valid-jwt-token');

    fireEvent.click(screen.getByTestId('logout-dialog-cancel-btn'));

    await waitFor(() => {
      expect(screen.queryByTestId('logout-confirmation-dialog')).toBeNull();
    });
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe('valid-jwt-token');
    expect(window.location.pathname).toBe('/seller/listings');
  });

  it('opens confirmation dialog from ShipperSidebar Logout and confirms logout to /login', async () => {
    mockAuthenticatedUser('customer', '/dashboard');

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    const logoutTrigger = await screen.findByRole('button', { name: /logout/i });
    fireEvent.click(logoutTrigger);

    expect(await screen.findByTestId('logout-confirmation-dialog')).toBeInTheDocument();
    expect(screen.getByText(/are you sure you want to log out\?/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('logout-dialog-confirm-btn'));

    expect(
      await screen.findByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument();
    expect(screen.queryByTestId('logout-confirmation-dialog')).toBeNull();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(CURRENT_USER_KEY)).toBeNull();
    expect(window.location.pathname).toBe('/login');
  });

  it('closes dialog on backdrop click and Close X button without confirming logout', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <LogoutConfirmationDialog
        isOpen
        lang="en"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByTestId('logout-confirmation-backdrop'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('logout-dialog-close-btn'));
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('prevents duplicate logout submissions while confirm action is in flight', async () => {
    let resolveLogout;
    const onConfirm = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveLogout = resolve;
        })
    );
    const onCancel = vi.fn();

    function ControlledHarness() {
      const [open, setOpen] = useState(true);
      return (
        <LogoutConfirmationDialog
          isOpen={open}
          lang="en"
          onCancel={onCancel}
          onConfirm={async () => {
            await onConfirm();
            setOpen(false);
          }}
        />
      );
    }

    render(<ControlledHarness />);

    const confirmBtn = screen.getByTestId('logout-dialog-confirm-btn');
    fireEvent.click(confirmBtn);
    fireEvent.click(confirmBtn);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirmBtn).toBeDisabled();
    expect(confirmBtn).toHaveTextContent(/logging out/i);
    expect(screen.getByTestId('logout-dialog-cancel-btn')).toBeDisabled();
    expect(screen.getByTestId('logout-dialog-close-btn')).toBeDisabled();

    // Escape should not dismiss while logout is in flight
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).not.toHaveBeenCalled();

    resolveLogout();
    await waitFor(() => {
      expect(screen.queryByTestId('logout-confirmation-dialog')).toBeNull();
    });
  });

  it('manages initial focus, Tab/Shift+Tab focus trap, Escape closing, and focus restoration', async () => {
    function FocusHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button
            type="button"
            data-testid="external-logout-trigger"
            onClick={() => setOpen(true)}
          >
            Logout
          </button>
          <LogoutConfirmationDialog
            isOpen={open}
            lang="en"
            onCancel={() => setOpen(false)}
            onConfirm={() => setOpen(false)}
          />
        </div>
      );
    }

    render(<FocusHarness />);

    const trigger = screen.getByTestId('external-logout-trigger');
    trigger.focus();
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);

    const closeBtn = screen.getByTestId('logout-dialog-close-btn');
    const cancelBtn = screen.getByTestId('logout-dialog-cancel-btn');
    const confirmBtn = screen.getByTestId('logout-dialog-confirm-btn');

    expect(cancelBtn).toHaveFocus();

    // Forward Tab from last button wraps to first button (Close X)
    confirmBtn.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeBtn).toHaveFocus();

    // Reverse Shift+Tab from first button wraps to last button (Confirm Logout)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(confirmBtn).toHaveFocus();

    // Escape closes dialog and restores focus to trigger
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('logout-confirmation-dialog')).toBeNull();
    });
    expect(trigger).toHaveFocus();
  });

  it('renders English, Telugu, and Hindi translations cleanly', () => {
    const { rerender } = render(
      <LogoutConfirmationDialog isOpen lang="en" onCancel={() => {}} onConfirm={() => {}} />
    );
    expect(screen.getByRole('heading', { name: 'Confirm Logout' })).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to log out?')).toBeInTheDocument();

    rerender(
      <LogoutConfirmationDialog isOpen lang="te" onCancel={() => {}} onConfirm={() => {}} />
    );
    expect(screen.getByRole('heading', { name: 'ఖాతా నుండి లాగౌట్' })).toBeInTheDocument();
    expect(
      screen.getByText('మీరు ఖచ్చితంగా లాగౌట్ చేయాలనుకుంటున్నారా?')
    ).toBeInTheDocument();
    expect(screen.getByTestId('logout-dialog-confirm-btn')).toHaveTextContent(
      'లాగౌట్ నిర్ధారించండి'
    );

    rerender(
      <LogoutConfirmationDialog isOpen lang="hi" onCancel={() => {}} onConfirm={() => {}} />
    );
    expect(screen.getByRole('heading', { name: 'खाते से लॉगआउट' })).toBeInTheDocument();
    expect(
      screen.getByText('क्या आप वाकई लॉगआउट करना चाहते हैं?')
    ).toBeInTheDocument();
    expect(screen.getByTestId('logout-dialog-confirm-btn')).toHaveTextContent(
      'लॉगआउट की पुष्टि करें'
    );
  });
});
