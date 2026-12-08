/**
 * Freight & Mediator Commission Calculator utility for LorrySetu.
 * Pure calculation logic shared across the FareCalculator UI and Trip Invoice/Receipt templates.
 */

export const FREIGHT_COMMISSION_RATE = 0.08; // 8% transparent mediator commission
export const FUEL_SURCHARGE_RATE = 0.05; // 5% optional diesel/highway fuel surcharge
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

  if (
    !Number.isFinite(baseFreight) ||
    !Number.isFinite(mediatorFee) ||
    !Number.isFinite(fuelSurcharge) ||
    !Number.isFinite(netPayable)
  ) {
    return {
      isValid: false,
      error: 'Calculated freight exceeds safe numeric limits.',
      distanceKm: 0,
      weightTons: 0,
      truckType,
      baseFreight: 0,
      commissionRate: FREIGHT_COMMISSION_RATE,
      mediatorFee: 0,
      fuelSurcharge: 0,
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
    fuelSurcharge,
    netPayable,
  };
}

function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Formats a clean, display-ready trip invoice object for Member 3's Trip Invoice/Receipt template.
 *
 * @param {Object} [booking]
 * @param {Object} [lorry]
 * @param {Object} [load]
 * @returns {{
 *   bookingRef: string,
 *   routeFrom: string,
 *   routeTo: string,
 *   truckType: string,
 *   capacityTons: number,
 *   baseFreight: number,
 *   commissionRate: number,
 *   mediatorFee: number,
 *   fuelSurcharge: number,
 *   netPayable: number,
 *   status: string,
 *   generatedAt: string
 * }}
 */
export function formatTripInvoice(booking = {}, lorry = {}, load = {}) {
  const safeBooking = booking || {};
  const safeLorry = lorry || {};
  const safeLoad = load || {};

  const truckType =
    safeBooking.truckType || safeLoad.truckType || safeLorry.truckType || 'N/A';
  const capacityTons = toFiniteNumber(
    safeBooking.capacityTons ?? safeLoad.capacityTons ?? safeLorry.capacityTons,
    0
  );

  const rawFare =
    safeBooking.fareEstimate ?? safeLoad.fareEstimate ?? safeLorry.fareEstimate;

  let baseFreight = 0;
  let commissionRate = FREIGHT_COMMISSION_RATE;
  let mediatorFee = 0;
  let fuelSurcharge = 0;
  let netPayable = 0;

  if (rawFare && typeof rawFare === 'object') {
    baseFreight = toFiniteNumber(rawFare.baseFreight, 0);
    commissionRate = toFiniteNumber(rawFare.commissionRate, FREIGHT_COMMISSION_RATE);
    mediatorFee = toFiniteNumber(rawFare.mediatorFee, 0);
    fuelSurcharge = toFiniteNumber(rawFare.fuelSurcharge, 0);
    netPayable = toFiniteNumber(
      rawFare.netPayable,
      baseFreight + mediatorFee + fuelSurcharge
    );
  } else if (typeof rawFare === 'number' && Number.isFinite(rawFare) && rawFare > 0) {
    netPayable = Math.round(rawFare);
    baseFreight = Math.round(netPayable / (1 + FREIGHT_COMMISSION_RATE));
    mediatorFee = netPayable - baseFreight;
  }

  const generatedAt = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  return {
    bookingRef: safeBooking.bookingRef || 'N/A',
    routeFrom:
      safeBooking.routeFrom || safeLoad.routeFrom || safeLorry.routeFrom || 'N/A',
    routeTo: safeBooking.routeTo || safeLoad.routeTo || safeLorry.routeTo || 'N/A',
    truckType,
    capacityTons,
    baseFreight,
    commissionRate,
    mediatorFee,
    fuelSurcharge,
    netPayable,
    status: safeBooking.status || safeLoad.status || safeLorry.status || 'Matched',
    generatedAt,
  };
}
