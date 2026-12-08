import { describe, expect, it } from 'vitest';
import {
  calculateFreight,
  formatTripInvoice,
  FREIGHT_COMMISSION_RATE,
  FUEL_SURCHARGE_RATE,
} from '../fareCalculator';

describe('calculateFreight', () => {
  it('computes accurate itemized freight for Open Body, Container, and Trailer', () => {
    // Open Body: 280 km * (32 + 15 * 2.5) = 280 * 69.5 = 19460
    const openBody = calculateFreight({
      distanceKm: 280,
      weightTons: 15,
      truckType: 'Open Body',
    });
    expect(openBody).toEqual({
      isValid: true,
      error: null,
      distanceKm: 280,
      weightTons: 15,
      truckType: 'Open Body',
      baseFreight: 19460,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 1557,
      fuelSurcharge: 0,
      netPayable: 21017,
    });

    // Container: 500 km * (38 + 15 * 3.0) = 500 * 83 = 41500
    const container = calculateFreight({
      distanceKm: 500,
      weightTons: 15,
      truckType: 'Container',
    });
    expect(container).toEqual({
      isValid: true,
      error: null,
      distanceKm: 500,
      weightTons: 15,
      truckType: 'Container',
      baseFreight: 41500,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 3320,
      fuelSurcharge: 0,
      netPayable: 44820,
    });

    // Trailer: 500 km * (48 + 25 * 3.5) = 500 * 135.5 = 67750
    const trailer = calculateFreight({
      distanceKm: 500,
      weightTons: 25,
      truckType: 'Trailer',
    });
    expect(trailer).toEqual({
      isValid: true,
      error: null,
      distanceKm: 500,
      weightTons: 25,
      truckType: 'Trailer',
      baseFreight: 67750,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 5420,
      fuelSurcharge: 0,
      netPayable: 73170,
    });
  });

  it('adds 5% fuel surcharge to netPayable only when includeFuelSurcharge is enabled', () => {
    const withoutSurcharge = calculateFreight({
      distanceKm: 275,
      weightTons: 15,
      truckType: 'Open Body',
      includeFuelSurcharge: false,
    });
    const withSurcharge = calculateFreight({
      distanceKm: 275,
      weightTons: 15,
      truckType: 'Open Body',
      includeFuelSurcharge: true,
    });

    const expectedSurcharge = Math.round(
      withoutSurcharge.baseFreight * FUEL_SURCHARGE_RATE
    );
    expect(withoutSurcharge.fuelSurcharge).toBe(0);
    expect(withSurcharge.baseFreight).toBe(withoutSurcharge.baseFreight);
    expect(withSurcharge.mediatorFee).toBe(withoutSurcharge.mediatorFee);
    expect(withSurcharge.fuelSurcharge).toBe(expectedSurcharge);
    expect(withSurcharge.netPayable).toBe(
      withoutSurcharge.netPayable + expectedSurcharge
    );
  });

  it('returns isValid: false and 0 amounts for 0, negative, NaN, and empty inputs', () => {
    const invalidCases = [
      { distanceKm: 0, weightTons: 15, truckType: 'Open Body' },
      { distanceKm: 200, weightTons: 0, truckType: 'Container' },
      { distanceKm: -120, weightTons: 15, truckType: 'Trailer' },
      { distanceKm: 200, weightTons: -8, truckType: 'Open Body' },
      { distanceKm: NaN, weightTons: 15, truckType: 'Container' },
      { distanceKm: 200, weightTons: NaN, truckType: 'Trailer' },
      { distanceKm: '', weightTons: '  ', truckType: 'Open Body' },
      { distanceKm: 200, weightTons: 15, truckType: 'Unknown' },
      undefined,
    ];

    for (const input of invalidCases) {
      const result = calculateFreight(input);
      expect(result.isValid).toBe(false);
      expect(typeof result.error).toBe('string');
      expect(result.error.length).toBeGreaterThan(0);
      expect(result.baseFreight).toBe(0);
      expect(result.mediatorFee).toBe(0);
      expect(result.fuelSurcharge).toBe(0);
      expect(result.netPayable).toBe(0);
    }
  });
});

describe('formatTripInvoice', () => {
  it('returns clean itemized invoice fields for Member 3 template', () => {
    const fareEstimate = calculateFreight({
      distanceKm: 275,
      weightTons: 15,
      truckType: 'Open Body',
      includeFuelSurcharge: true,
    });

    const booking = {
      bookingRef: 'LS-20261208-4821',
      lorryId: 'LRY-101',
      loadId: 'LOD-201',
      routeFrom: 'Vijayawada',
      routeTo: 'Hyderabad',
      truckType: 'Open Body',
      capacityTons: 15,
      fareEstimate,
      status: 'In-Transit',
    };

    const lorry = {
      id: 'LRY-101',
      truckType: 'Open Body',
      capacityTons: 18,
      routeFrom: 'Vijayawada',
      routeTo: 'Hyderabad',
    };

    const load = {
      id: 'LOD-201',
      truckType: 'Open Body',
      capacityTons: 15,
      routeFrom: 'Vijayawada',
      routeTo: 'Hyderabad',
    };

    const invoice = formatTripInvoice(booking, lorry, load);

    expect(invoice).toMatchObject({
      bookingRef: 'LS-20261208-4821',
      routeFrom: 'Vijayawada',
      routeTo: 'Hyderabad',
      truckType: 'Open Body',
      capacityTons: 15,
      baseFreight: fareEstimate.baseFreight,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: fareEstimate.mediatorFee,
      fuelSurcharge: fareEstimate.fuelSurcharge,
      netPayable: fareEstimate.netPayable,
      status: 'In-Transit',
    });
    expect(typeof invoice.generatedAt).toBe('string');
    expect(invoice.generatedAt.length).toBeGreaterThan(0);
  });

  it('returns safe fallback defaults when booking, lorry, or load are omitted', () => {
    const invoice = formatTripInvoice();
    expect(invoice).toMatchObject({
      bookingRef: 'N/A',
      routeFrom: 'N/A',
      routeTo: 'N/A',
      truckType: 'N/A',
      capacityTons: 0,
      baseFreight: 0,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 0,
      fuelSurcharge: 0,
      netPayable: 0,
      status: 'Matched',
    });
    expect(typeof invoice.generatedAt).toBe('string');
  });
});
