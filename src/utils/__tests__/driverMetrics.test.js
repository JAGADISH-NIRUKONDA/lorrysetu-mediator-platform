import { describe, expect, it } from 'vitest';
import {
  calculateDriverSummary,
  calculateFuelEfficiency,
  filterDriverTrips,
  getDocumentComplianceStatus,
  getNextTripStatus,
  getTripProgressPercent,
} from '../driverMetrics';
import { INITIAL_DRIVER_TRIPS, INITIAL_FUEL_LOGS } from '../../data/mockDriverData';

describe('driverMetrics utilities', () => {
  it('advances trip statuses cleanly along lifecycle and returns null at Delivered', () => {
    expect(getNextTripStatus('Assigned')).toBe('Picked Up');
    expect(getNextTripStatus('Picked Up')).toBe('In Transit');
    expect(getNextTripStatus('In Transit')).toBe('Delivered');
    expect(getNextTripStatus('Delivered')).toBeNull();
    expect(getNextTripStatus('Unknown')).toBeNull();
  });

  it('computes trip progress percentages and filters active vs completed trips', () => {
    expect(getTripProgressPercent({ distanceKm: 400, completedKm: 200, status: 'In Transit' })).toBe(50);
    expect(getTripProgressPercent({ distanceKm: 400, completedKm: 100, status: 'Delivered' })).toBe(100);

    expect(filterDriverTrips(INITIAL_DRIVER_TRIPS, 'active')).toHaveLength(2);
    expect(filterDriverTrips(INITIAL_DRIVER_TRIPS, 'completed')).toHaveLength(1);
    expect(filterDriverTrips(INITIAL_DRIVER_TRIPS, 'all')).toHaveLength(3);
  });

  it('calculates driver earnings, fuel expenses, net balance, and km/L efficiency', () => {
    const summary = calculateDriverSummary(INITIAL_DRIVER_TRIPS, INITIAL_FUEL_LOGS);
    expect(summary.totalTrips).toBe(3);
    expect(summary.activeTrips).toBe(2);
    expect(summary.completedTrips).toBe(1);
    expect(summary.totalDistanceKm).toBe(885);
    expect(summary.grossEarningsINR).toBe(55100);
    expect(summary.totalFuelINR).toBe(24910);
    expect(summary.netEarningsINR).toBe(30190);

    expect(calculateFuelEfficiency(885, 265)).toBe(3.34);
    expect(calculateFuelEfficiency(0, 50)).toBe(0);
  });

  it('classifies document compliance status by remaining days', () => {
    expect(getDocumentComplianceStatus(-2)).toBe('Expired');
    expect(getDocumentComplianceStatus(15)).toBe('Expiring Soon');
    expect(getDocumentComplianceStatus(120)).toBe('Valid');
  });
});
