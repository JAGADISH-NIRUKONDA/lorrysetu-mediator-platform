/**
 * Freight & Mediator Commission Calculator utility for LorrySetu.
 * Pure calculation logic shared across the FareCalculator UI and Trip Invoice/Receipt templates.
 */

export const FREIGHT_COMMISSION_RATE = 0.08; // 8% transparent mediator commission
export const FUEL_SURCHARGE_RATE = 0.05; // 5% optional diesel/highway fuel surcharge

export const TRUCK_RATE_CONFIG = {
  'Open Body': {
    label: 'Open Body',
    ratePerKm: 32,
    ratePerTonKm: 2.5,
  },
  Container: {
    label: 'Container',
    ratePerKm: 38,
    ratePerTonKm: 3.0,
  },
  Trailer: {
    label: 'Trailer',
    ratePerKm: 48,
    ratePerTonKm: 3.5,
  },
};

export const FREIGHT_TRUCK_TYPES = Object.keys(TRUCK_RATE_CONFIG);

function parsePositiveInput(value) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return NaN;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return NaN;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : NaN;
}

/**
 * Computes itemized freight charges and mediator commission for a commercial trip.
 *
 * @param {Object} params
 * @param {number|string} params.distanceKm - Trip distance in kilometers (> 0)
 * @param {number|string} params.weightTons - Load weight in metric tons (> 0)
 * @param {'Open Body'|'Container'|'Trailer'} params.truckType - Selected truck body category
 * @param {boolean} [params.includeFuelSurcharge=false] - Whether to include 5% fuel surcharge
 * @returns {{
 *   isValid: boolean,
 *   error: string | null,
 *   distanceKm: number,
 *   weightTons: number,
 *   truckType: string,
 *   baseFreight: number,
 *   commissionRate: number,
 *   mediatorFee: number,
 *   fuelSurcharge: number,
 *   netPayable: number
 * }}
 */
export function calculateFreight({
  distanceKm,
  weightTons,
  truckType,
  includeFuelSurcharge = false,
} = {}) {
  const parsedDistance = parsePositiveInput(distanceKm);
  const parsedWeight = parsePositiveInput(weightTons);
  const rateConfig = TRUCK_RATE_CONFIG[truckType];

  const invalidDistance = Number.isNaN(parsedDistance) || parsedDistance <= 0;
  const invalidWeight = Number.isNaN(parsedWeight) || parsedWeight <= 0;
  const invalidTruckType = !rateConfig;

  if (invalidDistance || invalidWeight || invalidTruckType) {
    const errors = [];
    if (invalidDistance) {
      errors.push('Distance must be greater than 0 km.');
    }
    if (invalidWeight) {
      errors.push('Load weight must be greater than 0 tons.');
    }
    if (invalidTruckType) {
      errors.push('Please select a valid truck type (Open Body, Container, or Trailer).');
    }

    return {
      isValid: false,
      error: errors.join(' '),
      distanceKm: Number.isNaN(parsedDistance) ? 0 : parsedDistance,
      weightTons: Number.isNaN(parsedWeight) ? 0 : parsedWeight,
      truckType: rateConfig ? truckType : '',
      baseFreight: 0,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 0,
      fuelSurcharge: 0,
      netPayable: 0,
    };
  }

  const perKmTotal = rateConfig.ratePerKm + parsedWeight * rateConfig.ratePerTonKm;
  const baseFreight = Math.round(parsedDistance * perKmTotal);
  const mediatorFee = Math.round(baseFreight * FREIGHT_COMMISSION_RATE);
  const fuelSurcharge = includeFuelSurcharge
    ? Math.round(baseFreight * FUEL_SURCHARGE_RATE)
    : 0;
  const netPayable = baseFreight + mediatorFee + fuelSurcharge;

  return {
    isValid: true,
    error: null,
    distanceKm: parsedDistance,
    weightTons: parsedWeight,
    truckType,
    baseFreight,
    commissionRate: FREIGHT_COMMISSION_RATE,
    mediatorFee,
    fuelSurcharge,
    netPayable,
  };
}
