/**
 * Smart Auto-Match Ranking utility for LorrySetu.
 * Pure scoring & ranking logic for pairing verified, available lorries with loads.
 */

function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase();
}

/**
 * Filters lorries for verified === true and status === "Available",
 * scores each from 0-100 against the target load, and returns them sorted
 * highest score first with `matchScore` and `matchReasons` attached.
 *
 * Scoring breakdown (max 100):
 * - Exact source & destination match (routeFrom & routeTo): +40 pts
 * - Exact truckType match: +30 pts
 * - Capacity fit (capacityTons >= load.capacityTons, minimal wasted capacity): +30 pts
 *
 * @param {Object} load
 * @param {Array<Object>} lorries
 * @returns {Array<Object>}
 */
export function rankLorriesForLoad(load, lorries = []) {
  if (!load || typeof load !== 'object' || !Array.isArray(lorries)) {
    return [];
  }

  const loadFrom = normalizeText(load.routeFrom);
  const loadTo = normalizeText(load.routeTo);
  const loadType = normalizeText(load.truckType);
  const loadCapacity = Number(load.capacityTons);
  const hasValidLoadCapacity = Number.isFinite(loadCapacity) && loadCapacity > 0;

  return lorries
    .filter(
      (lorry) =>
        lorry &&
        typeof lorry === 'object' &&
        lorry.verified === true &&
        lorry.status === 'Available'
    )
    .map((lorry) => {
      let matchScore = 0;
      const matchReasons = [];

      // 1. Exact source & destination match (+40 pts)
      const lorryFrom = normalizeText(lorry.routeFrom);
      const lorryTo = normalizeText(lorry.routeTo);
      if (loadFrom && loadTo && lorryFrom === loadFrom && lorryTo === loadTo) {
        matchScore += 40;
        matchReasons.push('Exact Route');
      }

      // 2. Exact truckType match (+30 pts)
      const lorryType = normalizeText(lorry.truckType);
      if (loadType && lorryType === loadType) {
        matchScore += 30;
        matchReasons.push('Exact Truck Type');
      }

      // 3. Capacity fit (+30 pts, higher score for minimal wasted capacity)
      const lorryCapacity = Number(lorry.capacityTons);
      let wastedCapacity = Number.POSITIVE_INFINITY;
      if (
        hasValidLoadCapacity &&
        Number.isFinite(lorryCapacity) &&
        lorryCapacity >= loadCapacity
      ) {
        wastedCapacity = lorryCapacity - loadCapacity;
        const wasteRatio = wastedCapacity / lorryCapacity;
        const capacityPoints = Math.min(
          30,
          Math.max(5, Math.round(30 * (1 - wasteRatio)))
        );
        matchScore += capacityPoints;
        matchReasons.push(wasteRatio <= 0.2 ? 'Ideal Capacity' : 'Sufficient Capacity');
      }

      return {
        ...lorry,
        matchScore: Math.min(100, Math.max(0, matchScore)),
        matchReasons,
        _wastedCapacity: wastedCapacity,
      };
    })
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return a._wastedCapacity - b._wastedCapacity;
    })
    .map(({ _wastedCapacity, ...rankedLorry }) => rankedLorry);
}
