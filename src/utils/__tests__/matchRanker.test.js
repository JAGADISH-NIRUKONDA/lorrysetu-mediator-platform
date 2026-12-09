import { describe, expect, it } from 'vitest';
import { rankLorriesForLoad } from '../matchRanker';
import { getRouteDistance, POPULAR_CORRIDORS } from '../routeMatrix';

describe('rankLorriesForLoad', () => {
  const sampleLoad = {
    id: 'LOD-201',
    routeFrom: 'Vijayawada',
    routeTo: 'Hyderabad',
    truckType: 'Open Body',
    capacityTons: 15,
  };

  it('excludes unverified (verified: false) and non-available lorries', () => {
    const lorries = [
      {
        id: 'LRY-UNVERIFIED',
        routeFrom: 'Vijayawada',
        routeTo: 'Hyderabad',
        truckType: 'Open Body',
        capacityTons: 15,
        verified: false,
        status: 'Available',
      },
      {
        id: 'LRY-MATCHED',
        routeFrom: 'Vijayawada',
        routeTo: 'Hyderabad',
        truckType: 'Open Body',
        capacityTons: 15,
        verified: true,
        status: 'Matched',
      },
      {
        id: 'LRY-TRANSIT',
        routeFrom: 'Vijayawada',
        routeTo: 'Hyderabad',
        truckType: 'Open Body',
        capacityTons: 15,
        verified: true,
        status: 'In-Transit',
      },
      {
        id: 'LRY-DELIVERED',
        routeFrom: 'Vijayawada',
        routeTo: 'Hyderabad',
        truckType: 'Open Body',
        capacityTons: 15,
        verified: true,
        status: 'Delivered',
      },
      {
        id: 'LRY-OK',
        routeFrom: 'Chennai',
        routeTo: 'Bengaluru',
        truckType: 'Container',
        capacityTons: 20,
        verified: true,
        status: 'Available',
      },
    ];

    const ranked = rankLorriesForLoad(sampleLoad, lorries);
    expect(ranked).toHaveLength(1);
    expect(ranked[0].id).toBe('LRY-OK');
  });

  it('ranks an exact route + truckType + ideal capacity lorry #1', () => {
    const lorries = [
      {
        id: 'LRY-TYPE-ONLY',
        routeFrom: 'Chennai',
        routeTo: 'Pune',
        truckType: 'Open Body',
        capacityTons: 16,
        verified: true,
        status: 'Available',
      },
      {
        id: 'LRY-OVERSIZED',
        routeFrom: 'Vijayawada',
        routeTo: 'Hyderabad',
        truckType: 'Open Body',
        capacityTons: 30,
        verified: true,
        status: 'Available',
      },
      {
        id: 'LRY-IDEAL',
        routeFrom: 'Vijayawada',
        routeTo: 'Hyderabad',
        truckType: 'Open Body',
        capacityTons: 15,
        verified: true,
        status: 'Available',
      },
    ];

    const ranked = rankLorriesForLoad(sampleLoad, lorries);

    expect(ranked.map((l) => l.id)).toEqual([
      'LRY-IDEAL',
      'LRY-OVERSIZED',
      'LRY-TYPE-ONLY',
    ]);
    expect(ranked[0].matchScore).toBe(100);
    expect(ranked[0].matchReasons).toEqual([
      'Exact Route',
      'Exact Truck Type',
      'Ideal Capacity',
    ]);
    expect(ranked[1].matchScore).toBeLessThan(100);
    expect(ranked[1].matchScore).toBeGreaterThan(ranked[2].matchScore);
  });

  it('returns an empty array safely when load or lorries are invalid', () => {
    expect(rankLorriesForLoad(null, [])).toEqual([]);
    expect(rankLorriesForLoad(sampleLoad, null)).toEqual([]);
  });
});

describe('getRouteDistance', () => {
  it('resolves popular corridors case-insensitively and bidirectionally', () => {
    expect(POPULAR_CORRIDORS.length).toBeGreaterThanOrEqual(6);
    expect(getRouteDistance('Vijayawada', 'Hyderabad')).toBe(275);
    expect(getRouteDistance('  hyderabad ', 'VIJAYAWADA')).toBe(275);
    expect(getRouteDistance('Chennai', 'Bengaluru')).toBe(350);
    expect(getRouteDistance('bengaluru', 'chennai')).toBe(350);
    expect(getRouteDistance('Delhi', 'Jaipur')).toBe(280);
  });

  it('returns null for unknown, empty, or identical city pairs', () => {
    expect(getRouteDistance('Vijayawada', 'Kochi')).toBeNull();
    expect(getRouteDistance('', 'Hyderabad')).toBeNull();
    expect(getRouteDistance('Hyderabad', 'Hyderabad')).toBeNull();
    expect(getRouteDistance(null, undefined)).toBeNull();
  });
});
