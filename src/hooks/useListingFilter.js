import { useCallback, useMemo, useState } from 'react';

export const DEFAULT_LISTING_FILTERS = {
  routeFrom: '',
  routeTo: '',
  truckType: 'All',
  minTonnage: '',
  availableDate: '',
};

export const LISTING_SORT_OPTIONS = [
  { value: 'default', label: 'Default Order' },
  { value: 'fare-asc', label: 'Lowest Fare First' },
  { value: 'capacity-desc', label: 'Highest Capacity First' },
  { value: 'date-asc', label: 'Earliest Date First' },
];

function getFareValue(item) {
  const raw = item?.fareEstimate;
  if (raw && typeof raw === 'object') {
    const net = Number(raw.netPayable);
    return Number.isFinite(net) ? net : Infinity;
  }
  if (raw === null || raw === undefined || raw === '') {
    return Infinity;
  }
  const num = Number(raw);
  return Number.isFinite(num) ? num : Infinity;
}

function getCapacityValue(item) {
  const raw = item?.capacityTons;
  if (raw === null || raw === undefined || raw === '') {
    return -Infinity;
  }
  const num = Number(raw);
  return Number.isFinite(num) ? num : -Infinity;
}

function getDateValue(item) {
  const raw = item?.availableDate;
  if (!raw) return Infinity;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : Infinity;
}

function compareAsc(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/**
 * Reusable filter and sort hook for both Lorry and Load listing arrays.
 * Filters instantaneously across source city, destination city, truck type,
 * minimum tonnage capacity, and availability date (on or before selected date),
 * and sorts filtered results according to `sortBy`.
 *
 * @param {Array<Object>} listings
 */
export function useListingFilter(listings = []) {
  const [filters, setFilters] = useState(DEFAULT_LISTING_FILTERS);
  const [sortBy, setSortBy] = useState('default');

  const setFilter = useCallback((field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_LISTING_FILTERS);
    setSortBy('default');
  }, []);

  const filteredListings = useMemo(() => {
    if (!Array.isArray(listings)) return [];

    const fromQuery = String(filters.routeFrom ?? '').trim().toLowerCase();
    const toQuery = String(filters.routeTo ?? '').trim().toLowerCase();
    const typeFilter = filters.truckType || 'All';
    const rawMinTonnage = String(filters.minTonnage ?? '').trim();
    const parsedMinTonnage = rawMinTonnage === '' ? NaN : Number(rawMinTonnage);
    const hasMinTonnage =
      rawMinTonnage !== '' && Number.isFinite(parsedMinTonnage) && parsedMinTonnage >= 0;
    const dateFilter = String(filters.availableDate ?? '').trim();

    const filtered = listings.filter((item) => {
      if (!item || typeof item !== 'object') return false;
      if (fromQuery) {
        const source = String(item.routeFrom || '').toLowerCase();
        if (!source.includes(fromQuery)) return false;
      }

      if (toQuery) {
        const destination = String(item.routeTo || '').toLowerCase();
        if (!destination.includes(toQuery)) return false;
      }

      if (typeFilter && typeFilter !== 'All' && item.truckType !== typeFilter) {
        return false;
      }

      if (hasMinTonnage) {
        const capacity = Number(item.capacityTons);
        if (!Number.isFinite(capacity) || capacity < parsedMinTonnage) {
          return false;
        }
      }

      if (dateFilter) {
        if (!item.availableDate || item.availableDate > dateFilter) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === 'fare-asc') {
      return [...filtered].sort((a, b) => compareAsc(getFareValue(a), getFareValue(b)));
    }
    if (sortBy === 'capacity-desc') {
      return [...filtered].sort((a, b) => compareAsc(getCapacityValue(b), getCapacityValue(a)));
    }
    if (sortBy === 'date-asc') {
      return [...filtered].sort((a, b) => compareAsc(getDateValue(a), getDateValue(b)));
    }

    return filtered;
  }, [listings, filters, sortBy]);

  return {
    filters,
    setFilter,
    resetFilters,
    sortBy,
    setSortBy,
    filteredListings,
  };
}
