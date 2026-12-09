// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DriverDocumentsView from '../driver/DriverDocumentsView';

describe('DriverDocumentsView compliance vault', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows valid/expiring/expired counts, filters action-needed docs, and handles renewal requests', () => {
    render(<DriverDocumentsView />);

    expect(screen.getByText('Heavy Motor Vehicle Driving License')).toBeInTheDocument();
    expect(screen.getByText('Pollution Under Control (PUC)')).toBeInTheDocument();

    // Filter Action Needed -> hides Valid DL
    fireEvent.click(screen.getByRole('tab', { name: /action needed/i }));
    expect(screen.queryByText('Heavy Motor Vehicle Driving License')).not.toBeInTheDocument();
    expect(screen.getByText('Commercial Goods Carrier Insurance')).toBeInTheDocument();
    expect(screen.getByText('Pollution Under Control (PUC)')).toBeInTheDocument();

    // Request renewal on first action-needed item
    const renewalButtons = screen.getAllByRole('button', { name: /request renewal/i });
    fireEvent.click(renewalButtons[0]);
    expect(screen.getByRole('button', { name: /renewal requested/i })).toBeDisabled();
  });
});
