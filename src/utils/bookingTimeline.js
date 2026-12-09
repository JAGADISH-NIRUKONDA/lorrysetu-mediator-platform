import { formatINR } from './finance.js';

/**
 * Computes elapsed time between the first and latest timestamp in `statusLogs`
 * and returns a compact human-readable duration (e.g., "0m", "14m", "2h 10m").
 *
 * @param {Array<{ status: string, timestamp: string }>} statusLogs
 * @returns {string}
 */
export function formatBookingDuration(statusLogs = []) {
  if (!Array.isArray(statusLogs) || statusLogs.length === 0) {
    return '0m';
  }

  const timestamps = statusLogs
    .map((entry) => (entry && entry.timestamp ? Date.parse(entry.timestamp) : NaN))
    .filter((ms) => Number.isFinite(ms));

  if (timestamps.length <= 1) {
    return '0m';
  }

  const earliest = Math.min(...timestamps);
  const latest = Math.max(...timestamps);
  const diffMs = Math.max(0, latest - earliest);

  if (diffMs === 0) {
    return '0m';
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  if (totalMinutes === 0) {
    return '< 1m';
  }

  if (totalMinutes < 60) {
    return `${totalMinutes}m`;
  }

  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);

  return parts.join(' ');
}

/**
 * Builds a clean, plain-text dispatch summary ready for WhatsApp or SMS.
 *
 * @param {Object} [booking]
 * @param {Object} [lorry]
 * @param {Object} [load]
 * @returns {string}
 */
export function buildDispatchSummary(booking = {}, lorry = {}, load = {}) {
  const safeBooking = booking || {};
  const safeLorry = lorry || {};
  const safeLoad = load || {};

  const bookingRef = safeBooking.bookingRef || 'N/A';
  const routeFrom =
    safeBooking.routeFrom || safeLoad.routeFrom || safeLorry.routeFrom || 'N/A';
  const routeTo =
    safeBooking.routeTo || safeLoad.routeTo || safeLorry.routeTo || 'N/A';
  const truckType =
    safeBooking.truckType || safeLoad.truckType || safeLorry.truckType || 'N/A';

  const rawTonnage =
    safeBooking.capacityTons ?? safeLoad.capacityTons ?? safeLorry.capacityTons;
  const tonnageNum = Number(rawTonnage);
  const tonnageDisplay =
    Number.isFinite(tonnageNum) && tonnageNum > 0 ? `${tonnageNum} Tons` : 'N/A';

  const rawFare =
    safeBooking.fareEstimate ?? safeLoad.fareEstimate ?? safeLorry.fareEstimate;
  const netPayableAmount =
    rawFare && typeof rawFare === 'object'
      ? Number(rawFare.netPayable ?? 0)
      : Number(rawFare ?? 0);
  const netPayableDisplay = formatINR(
    Number.isFinite(netPayableAmount) ? netPayableAmount : 0
  );

  const status =
    safeBooking.status || safeLoad.status || safeLorry.status || 'Matched';

  return [
    'LorrySetu Dispatch Summary',
    `Booking Ref: ${bookingRef}`,
    `Route: ${routeFrom} -> ${routeTo}`,
    `Truck Type: ${truckType}`,
    `Tonnage: ${tonnageDisplay}`,
    `Net Payable: ${netPayableDisplay}`,
    `Status: ${status}`,
  ].join('\n');
}
