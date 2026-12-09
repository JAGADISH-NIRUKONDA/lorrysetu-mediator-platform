// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import SessionExpiryWarningDialog from '../SessionExpiryWarningDialog';
import {
  AUTH_TOKEN_KEY,
  AuthProvider,
  CURRENT_USER_KEY,
} from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';
import {
  formatSessionCountdown,
  getJwtExpirationMs,
  getRemainingSessionMs,
} from '../../utils/jwtSession';

function makeUnsignedJwt(payload) {
  const encode = (obj) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.testsig`;
}

function setupAuthenticatedSession(token, userOverrides = {}) {
  const user = {
    id: 'USR-SELLER-1',
    fullName: 'Vikram Fleet',
    email: 'vikram@fleet.in',
    role: 'truck_owner',
    ...userOverrides,
  };

  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ user }),
  });

  window.history.replaceState(null, '', '/seller/listings');
  return { user, fetchSpy };
}

describe('PR #67: Session Expiration Warning UI', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('parses JWT expiration claims safely and formats remaining countdown time', () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const token = makeUnsignedJwt({ sub: 'USR-1', iat: nowSec, exp: nowSec + 125 });

    expect(getJwtExpirationMs(token)).toBe((nowSec + 125) * 1000);
    expect(getRemainingSessionMs(token, nowSec * 1000)).toBe(125000);
    expect(getJwtExpirationMs('not-a-jwt')).toBeNull();
    expect(getRemainingSessionMs('not-a-jwt')).toBeNull();

    expect(formatSessionCountdown(125000)).toBe('02:05');
    expect(formatSessionCountdown(3661000)).toBe('1:01:01');
    expect(formatSessionCountdown(0)).toBe('00:00');
    expect(formatSessionCountdown(-500)).toBe('00:00');
  });

  it('displays warning dialog with remaining countdown before JWT expiry and handles Continue Session without faking extension', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const baseTime = new Date('2026-12-09T10:00:00Z').getTime();
    vi.setSystemTime(baseTime);

    const nowSec = Math.floor(baseTime / 1000);
    // Token lifetime 20m, already 18m elapsed -> 2m (120s) remaining (inside 5m warning window)
    const token = makeUnsignedJwt({
      sub: 'USR-SELLER-1',
      iat: nowSec - 18 * 60,
      exp: nowSec + 120,
    });
    const { fetchSpy } = setupAuthenticatedSession(token);

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    const dialog = await screen.findByTestId('session-expiry-dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByTestId('session-expiry-countdown')).toHaveTextContent('02:00');
    expect(
      screen.getByText(/automatic token refresh is not enabled/i)
    ).toBeInTheDocument();

    // Countdown updates after 1 second
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.getByTestId('session-expiry-countdown')).toHaveTextContent('01:59');

    // Continue Session calls backend /api/auth/me without inventing a new exp
    const callsBeforeContinue = fetchSpy.mock.calls.length;
    fireEvent.click(screen.getByTestId('session-expiry-continue-btn'));

    await waitFor(() => {
      expect(screen.queryByTestId('session-expiry-dialog')).toBeNull();
    });
    expect(fetchSpy.mock.calls.length).toBeGreaterThan(callsBeforeContinue);
    expect(
      await screen.findByText(/active session verified until token expiry/i)
    ).toBeInTheDocument();

    // Advancing 10s must NOT re-open a duplicate warning dialog for the same token
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000);
    });
    expect(screen.queryByTestId('session-expiry-dialog')).toBeNull();
  });

  it('automatically expires session at JWT exp, clears auth storage, and redirects to /login', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const baseTime = new Date('2026-12-09T10:00:00Z').getTime();
    vi.setSystemTime(baseTime);

    const nowSec = Math.floor(baseTime / 1000);
    // 10-minute token with 10s left until expiry -> opens warning, expires 10s later
    const token = makeUnsignedJwt({
      sub: 'USR-SELLER-1',
      iat: nowSec - 590,
      exp: nowSec + 10,
    });
    setupAuthenticatedSession(token);

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    expect(await screen.findByTestId('session-expiry-dialog')).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10500);
    });

    expect(
      await screen.findByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument();
    expect(screen.queryByTestId('session-expiry-dialog')).toBeNull();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(CURRENT_USER_KEY)).toBeNull();
    expect(window.location.pathname).toBe('/login');
  });

  it('supports Logout and Sign In Again actions from the warning dialog', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const baseTime = new Date('2026-12-09T10:00:00Z').getTime();
    vi.setSystemTime(baseTime);

    const nowSec = Math.floor(baseTime / 1000);
    const token = makeUnsignedJwt({
      sub: 'USR-SELLER-1',
      iat: nowSec - 18 * 60,
      exp: nowSec + 120,
    });
    setupAuthenticatedSession(token);

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    expect(await screen.findByTestId('session-expiry-dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('session-expiry-logout-btn'));

    expect(
      await screen.findByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument();
    expect(screen.queryByTestId('session-expiry-dialog')).toBeNull();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(window.location.pathname).toBe('/login');

    // Verify Sign In Again callback triggers relogin flow on standalone dialog
    const onSignInAgain = vi.fn();
    render(
      <SessionExpiryWarningDialog
        isOpen
        remainingMs={90000}
        lang="en"
        onContinue={() => {}}
        onSignInAgain={onSignInAgain}
        onLogout={() => {}}
        onDismiss={() => {}}
      />
    );

    fireEvent.click(screen.getByTestId('session-expiry-relogin-btn'));
    expect(onSignInAgain).toHaveBeenCalledTimes(1);
  });

  it('prevents duplicate warning dialogs after Dismiss and avoids duplicate Continue calls', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const baseTime = new Date('2026-12-09T10:00:00Z').getTime();
    vi.setSystemTime(baseTime);

    const nowSec = Math.floor(baseTime / 1000);
    const token = makeUnsignedJwt({
      sub: 'USR-SELLER-1',
      iat: nowSec - 18 * 60,
      exp: nowSec + 120,
    });
    setupAuthenticatedSession(token);

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    expect(await screen.findByTestId('session-expiry-dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('session-expiry-dismiss-btn'));

    await waitFor(() => {
      expect(screen.queryByTestId('session-expiry-dialog')).toBeNull();
    });

    // Trigger focus/visibility and tick time: warning stays dismissed for the same token
    fireEvent(window, new Event('focus'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(screen.queryByTestId('session-expiry-dialog')).toBeNull();

    // Guard duplicate clicks on Continue Session
    let resolveContinue;
    const onContinue = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveContinue = resolve;
        })
    );
    render(
      <SessionExpiryWarningDialog
        isOpen
        remainingMs={60000}
        lang="en"
        onContinue={onContinue}
        onLogout={() => {}}
        onDismiss={() => {}}
      />
    );

    const continueBtn = screen.getByTestId('session-expiry-continue-btn');
    fireEvent.click(continueBtn);
    fireEvent.click(continueBtn);
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(continueBtn).toBeDisabled();
    resolveContinue();
  });

  it('cleans up active timers and window/document listeners on unmount', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const baseTime = new Date('2026-12-09T10:00:00Z').getTime();
    vi.setSystemTime(baseTime);

    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
    const removeWinListenerSpy = vi.spyOn(window, 'removeEventListener');
    const removeDocListenerSpy = vi.spyOn(document, 'removeEventListener');

    const nowSec = Math.floor(baseTime / 1000);
    const token = makeUnsignedJwt({
      sub: 'USR-SELLER-1',
      iat: nowSec - 18 * 60,
      exp: nowSec + 120,
    });
    setupAuthenticatedSession(token);

    const { unmount } = render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    expect(await screen.findByTestId('session-expiry-dialog')).toBeInTheDocument();

    clearTimeoutSpy.mockClear();
    clearIntervalSpy.mockClear();
    removeWinListenerSpy.mockClear();
    removeDocListenerSpy.mockClear();

    unmount();

    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(clearIntervalSpy).toHaveBeenCalled();
    expect(removeWinListenerSpy).toHaveBeenCalledWith('focus', expect.any(Function));
    expect(removeDocListenerSpy).toHaveBeenCalledWith(
      'visibilitychange',
      expect.any(Function)
    );
  });

  it('renders English, Telugu, and Hindi translations cleanly', () => {
    const { rerender } = render(
      <SessionExpiryWarningDialog
        isOpen
        remainingMs={95000}
        lang="en"
        onContinue={() => {}}
        onSignInAgain={() => {}}
        onLogout={() => {}}
        onDismiss={() => {}}
      />
    );
    expect(screen.getByRole('heading', { name: 'Session Expiring Soon' })).toBeInTheDocument();
    expect(screen.getByTestId('session-expiry-countdown')).toHaveTextContent('01:35');

    rerender(
      <SessionExpiryWarningDialog
        isOpen
        remainingMs={95000}
        lang="te"
        onContinue={() => {}}
        onSignInAgain={() => {}}
        onLogout={() => {}}
        onDismiss={() => {}}
      />
    );
    expect(screen.getByRole('heading', { name: 'సెషన్ త్వరలో ముగుస్తుంది' })).toBeInTheDocument();
    expect(screen.getByTestId('session-expiry-continue-btn')).toHaveTextContent(
      'సెషన్ కొనసాగించండి'
    );

    rerender(
      <SessionExpiryWarningDialog
        isOpen
        remainingMs={95000}
        lang="hi"
        onContinue={() => {}}
        onSignInAgain={() => {}}
        onLogout={() => {}}
        onDismiss={() => {}}
      />
    );
    expect(screen.getByRole('heading', { name: 'सत्र जल्द समाप्त होने वाला है' })).toBeInTheDocument();
    expect(screen.getByTestId('session-expiry-continue-btn')).toHaveTextContent(
      'सत्र जारी रखें'
    );
  });
});
