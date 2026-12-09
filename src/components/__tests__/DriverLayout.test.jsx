// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DriverLayout from '../driver/DriverLayout';

describe('DriverLayout navigation and duty status', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders sidebar links, switches tabs, and updates driver duty status', () => {
    const onNavChange = vi.fn();
    const onDutyStatusChange = vi.fn();
    const onLogout = vi.fn();

    render(
      <DriverLayout
        activeNav="driver_overview"
        onNavChange={onNavChange}
        onLogout={onLogout}
        dutyStatus="On Trip"
        onDutyStatusChange={onDutyStatusChange}
        currentUser={{ fullName: 'Raju Yadav', email: 'raju@fleet.in' }}
      >
        <div>Driver Body</div>
      </DriverLayout>
    );

    expect(screen.getByText('Driver Body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /my trips/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /my trips/i }));
    expect(onNavChange).toHaveBeenCalledWith('driver_trips');

    fireEvent.change(screen.getByLabelText(/driver duty status/i), {
      target: { value: 'Available' },
    });
    expect(onDutyStatusChange).toHaveBeenCalledWith('Available');
  });
});
