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

  it('renders Total Trips, Completed Trips, Pending Trips, and Total Earnings KPI cards from real trips data without dummy overrides', () => {
    const liveTrips = [
      {
        id: 'TRP-1',
        lrNumber: 'LR-1',
        origin: 'Hyderabad',
        destination: 'Pune',
        cargo: '16T Cement',
        distanceKm: 560,
        completedKm: 560,
        payoutINR: 31000,
        status: 'Delivered',
        nextCheckpoint: 'Delivered',
      },
      {
        id: 'TRP-2',
        lrNumber: 'LR-2',
        origin: 'Pune',
        destination: 'Nashik',
        cargo: '14T Auto Parts',
        distanceKm: 210,
        completedKm: 90,
        payoutINR: 14500,
        status: 'In Transit',
        nextCheckpoint: 'Chakan Hub',
      },
      {
        id: 'TRP-3',
        lrNumber: 'LR-3',
        origin: 'Nashik',
        destination: 'Surat',
        cargo: '12T Agri Produce',
        distanceKm: 240,
        completedKm: 0,
        payoutINR: 16500,
        status: 'Assigned',
        nextCheckpoint: 'Nashik Gate',
      },
    ];

    render(<DriverOverview trips={liveTrips} fuelLogs={[{ amountINR: 7000 }]} />);

    const grid = screen.getByTestId('driver-kpi-grid');
    expect(grid).toHaveClass('grid-cols-1', 'sm:grid-cols-2', 'lg:grid-cols-4');

    expect(screen.getByTestId('driver-kpi-total-trips')).toHaveTextContent('Total Trips');
    expect(screen.getByTestId('driver-kpi-total-trips')).toHaveTextContent('3');

    expect(screen.getByTestId('driver-kpi-completed-trips')).toHaveTextContent(
      'Completed Trips'
    );
    expect(screen.getByTestId('driver-kpi-completed-trips')).toHaveTextContent('1');

    expect(screen.getByTestId('driver-kpi-pending-trips')).toHaveTextContent(
      'Pending Trips'
    );
    expect(screen.getByTestId('driver-kpi-pending-trips')).toHaveTextContent('2');

    expect(screen.getByTestId('driver-kpi-total-earnings')).toHaveTextContent(
      'Total Earnings'
    );
    expect(screen.getByTestId('driver-kpi-total-earnings')).toHaveTextContent('₹62,000');
    expect(grid.querySelectorAll('svg')).toHaveLength(4);
  });

  it('uses zero values cleanly for an empty real trips array and honors backend currentUser driverStats', () => {
    const { rerender } = render(<DriverOverview trips={[]} fuelLogs={[]} />);

    expect(screen.getByTestId('driver-kpi-total-trips')).toHaveTextContent('0');
    expect(screen.getByTestId('driver-kpi-completed-trips')).toHaveTextContent('0');
    expect(screen.getByTestId('driver-kpi-pending-trips')).toHaveTextContent('0');
    expect(screen.getByTestId('driver-kpi-total-earnings')).toHaveTextContent('₹0');

    rerender(
      <DriverOverview
        currentUser={{
          fullName: 'Karthik Rao',
          driverStats: {
            totalTrips: 12,
            completedTrips: 9,
            pendingTrips: 3,
            totalEarningsINR: 185000,
            netEarningsINR: 142000,
            totalDistanceKm: 4120,
          },
        }}
      />
    );

    expect(screen.getByTestId('driver-kpi-total-trips')).toHaveTextContent('12');
    expect(screen.getByTestId('driver-kpi-completed-trips')).toHaveTextContent('9');
    expect(screen.getByTestId('driver-kpi-pending-trips')).toHaveTextContent('3');
    expect(screen.getByTestId('driver-kpi-total-earnings')).toHaveTextContent('₹1,85,000');
    expect(screen.getByText('4,120 km')).toBeInTheDocument();
  });
});
