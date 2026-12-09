// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DriverOverview from '../driver/DriverOverview';

describe('DriverOverview KPIs and active checkpoint', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders driver KPI summary, active route progress, and quick action navigation', () => {
    const onNavigate = vi.fn();

    render(
      <DriverOverview
        currentUser={{ fullName: 'Suresh Reddy' }}
        dutyStatus="Available"
        activeTripsCount={3}
        completedTripsCount={5}
        totalDistanceKm={1250}
        netEarningsINR={42500}
        onNavigate={onNavigate}
      />
    );

    expect(screen.getByText(/welcome back, suresh reddy/i)).toBeInTheDocument();
    expect(screen.getByText(/duty status: available/i)).toBeInTheDocument();
    expect(screen.getByText('₹42,500')).toBeInTheDocument();
    expect(screen.getByText('1,250 km')).toBeInTheDocument();
    expect(screen.getByText(/nellore toll plaza/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /manage trips/i }));
    expect(onNavigate).toHaveBeenCalledWith('driver_trips');

    fireEvent.click(screen.getByRole('button', { name: /log diesel expense/i }));
    expect(onNavigate).toHaveBeenCalledWith('driver_earnings');
  });
});
