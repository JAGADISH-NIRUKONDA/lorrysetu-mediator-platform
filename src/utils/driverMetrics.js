/**
 * Pure calculation & lifecycle helpers for LorrySetu Driver Dashboard.
 */

export const TRIP_STATUS_SEQUENCE = ['Assigned', 'Picked Up', 'In Transit', 'Delivered'];

export function getNextTripStatus(currentStatus) {
  const idx = TRIP_STATUS_SEQUENCE.indexOf(currentStatus);
  if (idx === -1 || idx >= TRIP_STATUS_SEQUENCE.length - 1) {
    return null;
  }
  return TRIP_STATUS_SEQUENCE[idx + 1];
}

export function getTripProgressPercent(trip) {
  if (!trip) return 0;
  if (trip.status === 'Delivered') return 100;
  const distance = Number(trip.distanceKm) || 0;
  const completed = Number(trip.completedKm) || 0;
  if (distance <= 0) return trip.status === 'Picked Up' ? 15 : 0;
  return Math.min(100, Math.max(0, Math.round((completed / distance) * 100)));
}

export function filterDriverTrips(trips = [], filter = 'all') {
  if (filter === 'active') {
    return trips.filter((t) => t.status !== 'Delivered');
  }
  if (filter === 'completed') {
    return trips.filter((t) => t.status === 'Delivered');
  }
  return trips;
}

export function calculateDriverSummary(trips = [], fuelLogs = []) {
  const activeTrips = trips.filter((t) => t.status !== 'Delivered').length;
  const completedTrips = trips.filter((t) => t.status === 'Delivered').length;
  const totalDistanceKm = trips.reduce(
    (sum, t) => sum + (t.status === 'Delivered' ? Number(t.distanceKm) || 0 : Number(t.completedKm) || 0),
    0
  );
  const grossEarningsINR = trips.reduce((sum, t) => sum + Math.max(0, Number(t.payoutINR) || 0), 0);
  const totalFuelINR = fuelLogs.reduce((sum, f) => sum + Math.max(0, Number(f.amountINR) || 0), 0);
  const totalLiters = fuelLogs.reduce((sum, f) => sum + Math.max(0, Number(f.liters) || 0), 0);

  return {
    totalTrips: trips.length,
    activeTrips,
    completedTrips,
    totalDistanceKm,
    grossEarningsINR,
    totalFuelINR,
    netEarningsINR: grossEarningsINR - totalFuelINR,
    totalLiters,
  };
}

export function calculateFuelEfficiency(distanceKm, litersUsed) {
  const km = Number(distanceKm) || 0;
  const liters = Number(litersUsed) || 0;
  if (km <= 0 || liters <= 0) return 0;
  return Number((km / liters).toFixed(2));
}

export function getDocumentComplianceStatus(daysRemaining) {
  const days = Number(daysRemaining);
  if (Number.isNaN(days) || days < 0) return 'Expired';
  if (days <= 30) return 'Expiring Soon';
  return 'Valid';
}
