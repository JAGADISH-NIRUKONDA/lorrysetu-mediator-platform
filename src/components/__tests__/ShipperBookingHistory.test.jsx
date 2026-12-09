// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  AUTH_TOKEN_KEY,
  AuthProvider,
  CURRENT_USER_KEY,
} from '../../context/AuthContext';
import { MediatorProvider } from '../../context/MediatorContext';
import App from '../../App';
import { isRoleAllowedForPath, pathForTab, resolveRoute } from '../../utils/protectedRoutes';

describe('PR #80: Shipper Booking History Route & Merged App Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('resolves /bookings for buyer role and denies non-buyer roles', () => {
    expect(resolveRoute('/bookings')).toMatchObject({
      type: 'protected',
      tab: 'bookings',
      allowedRoles: ['buyer'],
    });
    expect(pathForTab('bookings', 'customer')).toBe('/bookings');
    expect(isRoleAllowedForPath('/bookings', 'customer')).toBe(true);
    expect(isRoleAllowedForPath('/bookings', 'truck_owner')).toBe(false);
    expect(isRoleAllowedForPath('/bookings', 'mediator')).toBe(false);
  });

  it('navigates from Shipper Sidebar Bookings tab to BookingHistoryView and preserves auth/company features', async () => {
    const shipperUser = {
      id: 'USR-BUYER-1',
      fullName: 'Ramesh Shipper',
      email: 'ramesh@shipper.in',
      role: 'customer',
    };

    localStorage.setItem(AUTH_TOKEN_KEY, 'valid-shipper-token');
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(shipperUser));

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ user: shipperUser }),
    });

    window.history.replaceState(null, '', '/dashboard');

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    const bookingsNavBtn = await screen.findByRole('button', { name: /^bookings$/i });
    fireEvent.click(bookingsNavBtn);

    expect(
      await screen.findByRole('heading', { name: /booking history & trip details/i })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/bookings');
    expect(screen.getAllByText('BK-3011').length).toBeGreaterThanOrEqual(1);
  });

  it('renders CompanyLayout and CompanyDashboardView when role is company', async () => {
    const companyUser = {
      id: 'USR-COMP-1',
      fullName: 'Deccan Logistics Pvt Ltd',
      email: 'ops@deccan.in',
      role: 'company',
    };

    localStorage.setItem(AUTH_TOKEN_KEY, 'valid-company-token');
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(companyUser));

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ user: companyUser }),
    });

    window.history.replaceState(null, '', '/dashboard');

    render(
      <AuthProvider>
        <MediatorProvider>
          <App />
        </MediatorProvider>
      </AuthProvider>
    );

    expect(
      await screen.findByText(/company operational overview/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/welcome, deccan logistics pvt ltd/i)).toBeInTheDocument();
  });
});
