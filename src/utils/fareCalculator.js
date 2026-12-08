/**
 * Freight & Mediator Commission Calculator utility for LorrySetu.
 * Pure calculation logic shared across the FareCalculator UI and Trip Invoice/Receipt templates.
 */

export const FREIGHT_COMMISSION_RATE = 0.08; // 8% transparent mediator commission
export const MAX_DISTANCE_KM = 20000;
export const MAX_WEIGHT_TONS = 200;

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
 * @returns {{
 *   isValid: boolean,
 *   error: string | null,
 *   distanceKm: number,
 *   weightTons: number,
 *   truckType: string,
 *   baseFreight: number,
 *   commissionRate: number,
 *   mediatorFee: number,
 *   netPayable: number
 * }}
 */
export function calculateFreight({ distanceKm, weightTons, truckType } = {}) {
  const parsedDistance = parsePositiveInput(distanceKm);
  const parsedWeight = parsePositiveInput(weightTons);
  const rateConfig = TRUCK_RATE_CONFIG[truckType];

  const invalidDistance =
    Number.isNaN(parsedDistance) ||
    parsedDistance <= 0 ||
    parsedDistance > MAX_DISTANCE_KM;
  const invalidWeight =
    Number.isNaN(parsedWeight) ||
    parsedWeight <= 0 ||
    parsedWeight > MAX_WEIGHT_TONS;
  const invalidTruckType = !rateConfig;

  if (invalidDistance || invalidWeight || invalidTruckType) {
    const errors = [];
    if (Number.isNaN(parsedDistance) || parsedDistance <= 0) {
      errors.push('Distance must be greater than 0 km.');
    } else if (parsedDistance > MAX_DISTANCE_KM) {
      errors.push(`Distance cannot exceed ${MAX_DISTANCE_KM.toLocaleString('en-IN')} km.`);
    }
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      errors.push('Load weight must be greater than 0 tons.');
    } else if (parsedWeight > MAX_WEIGHT_TONS) {
      errors.push(`Load weight cannot exceed ${MAX_WEIGHT_TONS} tons.`);
    }
    if (invalidTruckType) {
      errors.push('Please select a valid truck type (Open Body, Container, or Trailer).');
    }

    return {
      isValid: false,
      error: errors.join(' '),
      distanceKm: 0,
      weightTons: 0,
      truckType: rateConfig ? truckType : '',
      baseFreight: 0,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 0,
      netPayable: 0,
    };
  }

  const perKmTotal = rateConfig.ratePerKm + parsedWeight * rateConfig.ratePerTonKm;
  const baseFreight = Math.round(parsedDistance * perKmTotal);
  const mediatorFee = Math.round(baseFreight * FREIGHT_COMMISSION_RATE);
  const netPayable = baseFreight + mediatorFee;

  if (!Number.isFinite(baseFreight) || !Number.isFinite(mediatorFee) || !Number.isFinite(netPayable)) {
    return {
      isValid: false,
      error: 'Calculated freight exceeds safe numeric limits.',
      distanceKm: 0,
      weightTons: 0,
      truckType,
      baseFreight: 0,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 0,
      netPayable: 0,
    };
  }

  return {
    isValid: true,
    error: null,
    distanceKm: parsedDistance,
    weightTons: parsedWeight,
    truckType,
    baseFreight,
    commissionRate: FREIGHT_COMMISSION_RATE,
    mediatorFee,
    netPayable,
  };
}
