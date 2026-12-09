/**
 * Popular Indian freight corridor distance matrix for LorrySetu.
 * Used to auto-fill route distances in FareCalculator and MatchModal.
 */

export const POPULAR_CORRIDORS = [
  { routeFrom: 'Vijayawada', routeTo: 'Hyderabad', distanceKm: 275 },
  { routeFrom: 'Chennai', routeTo: 'Bengaluru', distanceKm: 350 },
  { routeFrom: 'Mumbai', routeTo: 'Pune', distanceKm: 150 },
  { routeFrom: 'Hyderabad', routeTo: 'Bengaluru', distanceKm: 575 },
  { routeFrom: 'Visakhapatnam', routeTo: 'Vijayawada', distanceKm: 350 },
  { routeFrom: 'Delhi', routeTo: 'Jaipur', distanceKm: 280 },
  { routeFrom: 'Guntur', routeTo: 'Chennai', distanceKm: 420 },
  { routeFrom: 'Mumbai', routeTo: 'Hyderabad', distanceKm: 710 },
  { routeFrom: 'Chennai', routeTo: 'Pune', distanceKm: 1180 },
  { routeFrom: 'Pune', routeTo: 'Hyderabad', distanceKm: 560 },
  { routeFrom: 'Bengaluru', routeTo: 'Mumbai', distanceKm: 985 },
  { routeFrom: 'Guntur', routeTo: 'Vijayawada', distanceKm: 40 },
];

function normalizeCity(value) {
  return String(value ?? '').trim().toLowerCase();
}

/**
 * Looks up the distance in km between two cities in POPULAR_CORRIDORS.
 * Matching is case-insensitive and bidirectional.
 *
 * @param {string} routeFrom
 * @param {string} routeTo
 * @returns {number | null}
 */
export function getRouteDistance(routeFrom, routeTo) {
  const from = normalizeCity(routeFrom);
  const to = normalizeCity(routeTo);

  if (!from || !to || from === to) {
    return null;
  }

  const match = POPULAR_CORRIDORS.find((corridor) => {
    const cFrom = normalizeCity(corridor.routeFrom);
    const cTo = normalizeCity(corridor.routeTo);
    return (cFrom === from && cTo === to) || (cFrom === to && cTo === from);
  });

  return match ? match.distanceKm : null;
}
