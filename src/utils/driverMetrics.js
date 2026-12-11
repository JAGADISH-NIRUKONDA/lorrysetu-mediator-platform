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

function toNonNegativeCount(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

/**
 * Resolves Driver Overview KPI totals from real data first (trips array,
 * backend currentUser stats, or explicit numeric props) before falling back
 * to preview defaults when no live data is supplied.
 */
export function resolveDriverKpiMetrics({
  trips,
  fuelLogs,
  currentUser,
  totalTrips,
  completedTrips,
  pendingTrips,
  activeTripsCount,
  completedTripsCount,
  totalEarningsINR,
  netEarningsINR,
  fallbackTrips = [],
  fallbackFuelLogs = [],
} = {}) {
  const backendStats =
    currentUser?.driverStats || currentUser?.stats || currentUser?.kpiSummary || null;

  if (Array.isArray(trips)) {
    const summary = calculateDriverSummary(
      trips,
      Array.isArray(fuelLogs) ? fuelLogs : []
    );
    const resolvedCompleted = toNonNegativeCount(
      completedTrips ?? completedTripsCount,
      summary.completedTrips
    );
    const resolvedPending = toNonNegativeCount(
      pendingTrips ?? activeTripsCount,
      summary.activeTrips
    );
    const resolvedTotal = toNonNegativeCount(totalTrips, summary.totalTrips);
    const resolvedEarnings = toNonNegativeCount(
      totalEarningsINR,
      summary.grossEarningsINR
    );

    return {
      totalTrips: resolvedTotal,
      completedTrips: resolvedCompleted,
      pendingTrips: resolvedPending,
      totalEarningsINR: resolvedEarnings,
      netEarningsINR: toNonNegativeCount(netEarningsINR, summary.netEarningsINR),
      totalDistanceKm: summary.totalDistanceKm,
      hasRealData: true,
    };
  }

  if (backendStats && typeof backendStats === 'object') {
    const resolvedCompleted = toNonNegativeCount(
      completedTrips ?? completedTripsCount ?? backendStats.completedTrips,
      0
    );
    const resolvedPending = toNonNegativeCount(
      pendingTrips ??
        activeTripsCount ??
        backendStats.pendingTrips ??
        backendStats.activeTrips,
      0
    );
    const resolvedTotal = toNonNegativeCount(
      totalTrips ?? backendStats.totalTrips,
      resolvedCompleted + resolvedPending
    );
    const resolvedEarnings = toNonNegativeCount(
      totalEarningsINR ??
        backendStats.totalEarningsINR ??
        backendStats.grossEarningsINR ??
        backendStats.netEarningsINR,
      0
    );

    return {
      totalTrips: resolvedTotal,
      completedTrips: resolvedCompleted,
      pendingTrips: resolvedPending,
      totalEarningsINR: resolvedEarnings,
      netEarningsINR: toNonNegativeCount(
        netEarningsINR ?? backendStats.netEarningsINR,
        resolvedEarnings
      ),
      totalDistanceKm: toNonNegativeCount(backendStats.totalDistanceKm, 0),
      hasRealData: true,
    };
  }

  const hasExplicitProps =
    totalTrips !== undefined ||
    completedTrips !== undefined ||
    pendingTrips !== undefined ||
    activeTripsCount !== undefined ||
    completedTripsCount !== undefined ||
    totalEarningsINR !== undefined ||
    netEarningsINR !== undefined;

  if (hasExplicitProps) {
    const resolvedCompleted = toNonNegativeCount(
      completedTrips ?? completedTripsCount,
      0
    );
    const resolvedPending = toNonNegativeCount(
      pendingTrips ?? activeTripsCount,
      0
    );
    const resolvedTotal = toNonNegativeCount(
      totalTrips,
      resolvedCompleted + resolvedPending
    );
    const resolvedEarnings = toNonNegativeCount(
      totalEarningsINR ?? netEarningsINR,
      0
    );

    return {
      totalTrips: resolvedTotal,
      completedTrips: resolvedCompleted,
      pendingTrips: resolvedPending,
      totalEarningsINR: resolvedEarnings,
      netEarningsINR: toNonNegativeCount(netEarningsINR, resolvedEarnings),
      totalDistanceKm: 0,
      hasRealData: true,
    };
  }

  const fallbackSummary = calculateDriverSummary(fallbackTrips, fallbackFuelLogs);
  return {
    totalTrips: fallbackSummary.totalTrips,
    completedTrips: fallbackSummary.completedTrips,
    pendingTrips: fallbackSummary.activeTrips,
    totalEarningsINR: fallbackSummary.grossEarningsINR,
    netEarningsINR: fallbackSummary.netEarningsINR,
    totalDistanceKm: fallbackSummary.totalDistanceKm,
    hasRealData: false,
  };
}
