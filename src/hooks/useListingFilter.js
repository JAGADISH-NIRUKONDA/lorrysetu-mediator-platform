import { useCallback, useMemo, useState } from 'react';

export const DEFAULT_LISTING_FILTERS = {
  routeFrom: '',
  routeTo: '',
  truckType: 'All',
  minTonnage: '',
  availableDate: '',
};

/**
 * Reusable filter hook for both Lorry and Load listing arrays.
 * Filters instantaneously across source city, destination city, truck type,
 * minimum tonnage capacity, and availability date (on or before selected date).
 *
 * @param {Array<Object>} listings
 */
export function useListingFilter(listings = []) {
  const [filters, setFilters] = useState(DEFAULT_LISTING_FILTERS);

  const setFilter = useCallback((field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_LISTING_FILTERS);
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

    return listings.filter((item) => {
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
  }, [listings, filters]);

  return {
    filters,
    setFilter,
    resetFilters,
    filteredListings,
  };
}
