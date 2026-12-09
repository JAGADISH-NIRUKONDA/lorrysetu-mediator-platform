// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DriverEarningsView from '../driver/DriverEarningsView';

describe('DriverEarningsView payouts and diesel expense logger', () => {
  afterEach(() => {
    cleanup();
  });

  it('displays initial earnings totals, validates invalid fuel entries, and adds new diesel log', () => {
    render(<DriverEarningsView />);

    expect(screen.getByText('₹55,100')).toBeInTheDocument();
    expect(screen.getByText('₹24,910')).toBeInTheDocument();
    expect(screen.getByText('₹30,190')).toBeInTheDocument();

    // Submit empty station -> validation error
    fireEvent.click(screen.getByRole('button', { name: /add fuel entry/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/enter the fuel station/i);

    // Fill valid fuel entry
    fireEvent.change(screen.getByLabelText(/fuel station/i), {
      target: { value: 'BPCL Highway Pump, Nellore' },
    });
    fireEvent.change(screen.getByLabelText(/diesel \(liters\)/i), {
      target: { value: '50' },
    });
    fireEvent.change(screen.getByLabelText(/amount \(₹\)/i), {
      target: { value: '4800' },
    });

    fireEvent.click(screen.getByRole('button', { name: /add fuel entry/i }));

    expect(screen.getByText('BPCL Highway Pump, Nellore')).toBeInTheDocument();
    expect(screen.getByText('₹29,710')).toBeInTheDocument();
    expect(screen.getByText('₹25,390')).toBeInTheDocument();
  });
});
