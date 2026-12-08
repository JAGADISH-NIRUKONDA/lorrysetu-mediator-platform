/**
 * Backhaul / Return-Load Finder utility for LorrySetu.
 * Helps mediators eliminate empty return trips by suggesting compatible Requested loads
 * starting at a booking's destination city.
 */

function normalizeCity(value) {
  return String(value ?? '').trim().toLowerCase();
}

/**
 * Finds Requested loads originating at `booking.routeTo` that fit inside `lorry.capacityTons`.
 * Full round-trip loads heading back to `booking.routeFrom` are tagged `isDirectReturn: true`
 * and prioritized first.
 *
 * @param {Object} booking
 * @param {Array<Object>} loads
 * @param {Object} lorry
 * @returns {Array<Object>}
 */
export function findReturnLoads(booking, loads = [], lorry) {
  if (
    !booking ||
    typeof booking !== 'object' ||
    !lorry ||
    typeof lorry !== 'object' ||
    !Array.isArray(loads)
  ) {
    return [];
  }

  const outboundFrom = normalizeCity(booking.routeFrom);
  const outboundTo = normalizeCity(booking.routeTo);
  const lorryCapacity = Number(lorry.capacityTons);
  const lorryType = normalizeCity(lorry.truckType);

  if (!outboundTo || !Number.isFinite(lorryCapacity) || lorryCapacity <= 0) {
    return [];
  }

  return loads
    .filter((load) => {
      if (!load || typeof load !== 'object') return false;
      if (load.id && booking.loadId && load.id === booking.loadId) return false;
      if (load.status !== 'Requested') return false;
      if (normalizeCity(load.routeFrom) !== outboundTo) return false;

      const loadCapacity = Number(load.capacityTons);
      return (
        Number.isFinite(loadCapacity) &&
        loadCapacity > 0 &&
        loadCapacity <= lorryCapacity
      );
    })
    .map((load) => {
      const isDirectReturn =
        Boolean(outboundFrom) && normalizeCity(load.routeTo) === outboundFrom;
      return {
        ...load,
        isDirectReturn,
      };
    })
    .sort((a, b) => {
      if (a.isDirectReturn !== b.isDirectReturn) {
        return a.isDirectReturn ? -1 : 1;
      }
      if (lorryType) {
        const aSameType = normalizeCity(a.truckType) === lorryType ? 1 : 0;
        const bSameType = normalizeCity(b.truckType) === lorryType ? 1 : 0;
        if (bSameType !== aSameType) {
          return bSameType - aSameType;
        }
      }
      return Number(b.capacityTons) - Number(a.capacityTons);
    });
}
