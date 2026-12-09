// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DriverTripsView from '../driver/DriverTripsView';

describe('DriverTripsView lifecycle and filtering', () => {
  afterEach(() => {
    cleanup();
  });

  it('filters active vs completed trips, searches by route, and advances trip lifecycle', () => {
    render(<DriverTripsView />);

    expect(screen.getByText('LR-AP16-9042')).toBeInTheDocument();
    expect(screen.getByText('LR-TS09-3118')).toBeInTheDocument();
    expect(screen.getByText('LR-KA01-7720')).toBeInTheDocument();

    // Filter completed
    fireEvent.click(screen.getByRole('tab', { name: /completed/i }));
    expect(screen.queryByText('LR-TS09-3118')).not.toBeInTheDocument();
    expect(screen.getByText('LR-KA01-7720')).toBeInTheDocument();

    // Back to active and search for Guntur
    fireEvent.click(screen.getByRole('tab', { name: /active/i }));
    fireEvent.change(screen.getByLabelText(/search driver trips/i), {
      target: { value: 'Guntur' },
    });
    expect(screen.getByText('LR-TS09-3118')).toBeInTheDocument();
    expect(screen.queryByText('LR-AP16-9042')).not.toBeInTheDocument();

    // Advance Assigned -> Picked Up -> In Transit -> Delivered
    fireEvent.click(screen.getByRole('button', { name: /mark picked up/i }));
    expect(screen.getByRole('button', { name: /start transit/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /start transit/i }));
    expect(screen.getByRole('button', { name: /mark delivered/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /mark delivered/i }));
    expect(screen.queryByText('LR-TS09-3118')).not.toBeInTheDocument();
  });
});
