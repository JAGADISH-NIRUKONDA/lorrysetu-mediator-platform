import React, { useRef, useState } from 'react';
import {
  Search,
  MapPin,
  Truck,
  Weight,
  Calendar,
  RotateCcw,
  Package,
  Handshake,
  ArrowUpDown,
} from 'lucide-react';
import { FREIGHT_TRUCK_TYPES } from '../utils/fareCalculator';
import { useMediator } from '../context/MediatorContext';
import { useListingFilter } from '../hooks/useListingFilter';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import FreightLorryCard from './FreightLorryCard';
import LoadCard from './LoadCard';
import MatchModal from './MatchModal';
import ActivityFeedPanel from './ActivityFeedPanel';
import BookingDetailDrawer from './BookingDetailDrawer';
import MediatorStatsBar from './MediatorStatsBar';
import TripStatusTracker from './TripStatusTracker';

/**
 * Reusable empty-state UI shown whenever no listings match the active filters.
 */
export function EmptyListingState({
  title = 'No matching lorries or loads found',
  description = 'Try widening your route, lowering minimum tonnage, or clearing the availability date filter.',
  onClearFilters,
}) {
  return (
    <section className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-8 sm:p-10 text-center">
      <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 flex items-center justify-center mb-3">
        <Search className="w-7 h-7 text-slate-500" />
      </div>
      <h3 className="text-lg font-extrabold text-[#1E293B]">{title}</h3>
      <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">{description}</p>
      {onClearFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-xs transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Clear Filters</span>
        </button>
      )}
    </section>
  );
}

/**
 * Reusable search & 5-criteria filter bar for Lorries and Loads.
 */
export default function SearchFilterBar({
  filters,
  onFilterChange,
  onResetFilters,
  sortBy = 'default',
  onSortChange,
  totalCount,
  filteredCount,
  itemLabel = 'listings',
}) {
  const sourceCityInputRef = useRef(null);

  useKeyboardShortcuts({
    onFocusSearch: () => {
      sourceCityInputRef.current?.focus();
    },
    onResetFilters: () => {
      if (onResetFilters) {
        onResetFilters();
      }
    },
  });

  const safeFilters = {
    routeFrom: filters?.routeFrom ?? '',
    routeTo: filters?.routeTo ?? '',
    truckType: filters?.truckType ?? 'All',
    minTonnage: filters?.minTonnage ?? '',
    availableDate: filters?.availableDate ?? '',
  };

  const hasActiveFilters =
    String(safeFilters.routeFrom).trim() !== '' ||
    String(safeFilters.routeTo).trim() !== '' ||
    safeFilters.truckType !== 'All' ||
    String(safeFilters.minTonnage).trim() !== '' ||
    String(safeFilters.availableDate).trim() !== '' ||
    sortBy !== 'default';

  return (
    <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Source City */}
        <div>
          <label
            htmlFor="filter-route-from"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Source City
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#F97316] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={sourceCityInputRef}
              id="filter-route-from"
              type="text"
              value={safeFilters.routeFrom}
              onChange={(e) => onFilterChange('routeFrom', e.target.value)}
              placeholder="e.g. Vijayawada"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold text-[#1E293B] bg-[#F8FAFC]"
            />
          </div>
        </div>

        {/* Destination City */}
        <div>
          <label
            htmlFor="filter-route-to"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Destination City
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#16A34A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="filter-route-to"
              type="text"
              value={safeFilters.routeTo}
              onChange={(e) => onFilterChange('routeTo', e.target.value)}
              placeholder="e.g. Hyderabad"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold text-[#1E293B] bg-[#F8FAFC]"
            />
          </div>
        </div>

        {/* Truck Type */}
        <div>
          <label
            htmlFor="filter-truck-type"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Truck Type
          </label>
          <div className="relative">
            <Truck className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="filter-truck-type"
              value={safeFilters.truckType}
              onChange={(e) => onFilterChange('truckType', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B] bg-white cursor-pointer"
            >
              <option value="All">All</option>
              {FREIGHT_TRUCK_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Min Tonnage */}
        <div>
          <label
            htmlFor="filter-min-tonnage"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Min Tonnage (tons)
          </label>
          <div className="relative">
            <Weight className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="filter-min-tonnage"
              type="number"
              min="0"
              step="1"
              value={safeFilters.minTonnage}
              onChange={(e) => onFilterChange('minTonnage', e.target.value)}
              placeholder="e.g. 18"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold text-[#1E293B] bg-[#F8FAFC]"
            />
          </div>
          {String(safeFilters.minTonnage).trim() !== '' &&
            Number(safeFilters.minTonnage) < 0 && (
              <p className="mt-1 text-[11px] font-bold text-red-600">
                Enter 0 or higher
              </p>
            )}
        </div>

        {/* Availability Date */}
        <div>
          <label
            htmlFor="filter-available-date"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Available On/Before
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="filter-available-date"
              type="date"
              value={safeFilters.availableDate}
              onChange={(e) => onFilterChange('availableDate', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold text-[#1E293B] bg-[#F8FAFC]"
            />
          </div>
        </div>
      </div>

      {/* Results Count + Sort By + Reset Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <p className="text-sm font-bold text-slate-600">
          Showing <span className="text-[#1E293B] font-extrabold">{filteredCount}</span>
          {typeof totalCount === 'number' ? ` of ${totalCount}` : ''} {itemLabel}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-sort-by"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Sort By</span>
            </label>
            <select
              id="filter-sort-by"
              value={sortBy}
              onChange={(e) => onSortChange?.(e.target.value)}
              className="px-3 py-1.5 rounded-lg border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-xs font-bold text-[#1E293B] bg-white cursor-pointer"
            >
              <option value="default">Default</option>
              <option value="fare-asc">Lowest Fare</option>
              <option value="capacity-desc">Highest Tonnage</option>
              <option value="date-asc">Earliest Date</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              hasActiveFilters
                ? 'text-[#F97316] bg-orange-50 hover:bg-orange-100 border-orange-200 cursor-pointer'
                : 'text-slate-400 bg-slate-50 border-slate-200 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Keyboard Shortcuts Hint */}
      <p className="text-[11px] font-medium text-slate-400">
        Shortcuts: / Search · Alt+R Reset · Esc Close
      </p>
    </section>
  );
}

/**
 * Browser preview/test view connecting SearchFilterBar, useListingFilter,
 * FreightLorryCard, LoadCard, MediatorContext, and MatchModal.
 */
export function SearchFilterPreview() {
  const { lorries, loads, bookings } = useMediator();
  const [datasetMode, setDatasetMode] = useState('loads');
  const [matchingLoad, setMatchingLoad] = useState(null);
  const [selectedBookingRef, setSelectedBookingRef] = useState(null);

  const selectedBooking = selectedBookingRef
    ? bookings.find((b) => b.bookingRef === selectedBookingRef) || null
    : null;
  const selectedBookingLorry = selectedBooking
    ? lorries.find((l) => l.id === selectedBooking.lorryId) || null
    : null;
  const selectedBookingLoad = selectedBooking
    ? loads.find((l) => l.id === selectedBooking.loadId) || null
    : null;

  const activeDataset = datasetMode === 'lorries' ? lorries : loads;
  const { filters, setFilter, resetFilters, sortBy, setSortBy, filteredListings } =
    useListingFilter(activeDataset);

  return (
    <div className="space-y-6">
      <section className="bg-[#1E293B] text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Load &amp; Lorry Search &amp; Mediator Matching
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Filter lorries or loads and click &ldquo;Match Lorry&rdquo; on any Requested load to assign a verified lorry.
          </p>
        </div>

        <div className="inline-flex bg-slate-800 border border-slate-700 rounded-xl p-1 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setDatasetMode('loads')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              datasetMode === 'loads'
                ? 'bg-[#F97316] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Loads ({loads.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setDatasetMode('lorries')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              datasetMode === 'lorries'
                ? 'bg-[#F97316] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Lorries ({lorries.length})</span>
          </button>
        </div>
      </section>

      <MediatorStatsBar />

      <SearchFilterBar
        filters={filters}
        onFilterChange={setFilter}
        onResetFilters={resetFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
        totalCount={activeDataset.length}
        filteredCount={filteredListings.length}
        itemLabel={datasetMode}
      />

      {filteredListings.length === 0 ? (
        <EmptyListingState
          title={`No ${datasetMode} match your current filters`}
          onClearFilters={resetFilters}
        />
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredListings.map((item) =>
            datasetMode === 'lorries' ? (
              <FreightLorryCard
                key={item.id}
                id={item.id}
                truckType={item.truckType}
                capacityTons={item.capacityTons}
                routeFrom={item.routeFrom}
                routeTo={item.routeTo}
                availableDate={item.availableDate}
                fareEstimate={item.fareEstimate}
                status={item.status}
                verified={item.verified}
              />
            ) : (
              <LoadCard
                key={item.id}
                id={item.id}
                truckType={item.truckType}
                capacityTons={item.capacityTons}
                routeFrom={item.routeFrom}
                routeTo={item.routeTo}
                availableDate={item.availableDate}
                fareEstimate={item.fareEstimate}
                status={item.status}
                onMatchLorry={() => setMatchingLoad(item)}
              />
            )
          )}
        </section>
      )}

      {/* Active Trip Bookings & Status Lifecycle */}
      {bookings.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
              <Handshake className="w-5 h-5 text-[#16A34A]" />
              <span>Active Trip Bookings ({bookings.length})</span>
            </h2>
          </div>
          <div className="space-y-4">
            {bookings.map((b) => (
              <TripStatusTracker
                key={b.bookingRef}
                booking={b}
                onViewDetails={() => setSelectedBookingRef(b.bookingRef)}
              />
            ))}
          </div>
        </section>
      )}

      <ActivityFeedPanel defaultOpen={false} />

      {matchingLoad && (
        <MatchModal
          load={matchingLoad}
          onClose={() => setMatchingLoad(null)}
        />
      )}

      {selectedBooking && (
        <BookingDetailDrawer
          booking={selectedBooking}
          lorry={selectedBookingLorry}
          load={selectedBookingLoad}
          onClose={() => setSelectedBookingRef(null)}
        />
      )}
    </div>
  );
}
