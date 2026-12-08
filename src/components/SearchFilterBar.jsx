import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Truck,
  Weight,
  Calendar,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Package,
} from 'lucide-react';
import { FREIGHT_TRUCK_TYPES } from '../utils/fareCalculator';
import { formatINR } from '../utils/finance';
import { mockLorries, mockLoads } from '../data/mockListings';
import { useListingFilter } from '../hooks/useListingFilter';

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
  totalCount,
  filteredCount,
  itemLabel = 'listings',
}) {
  const hasActiveFilters =
    filters.routeFrom.trim() !== '' ||
    filters.routeTo.trim() !== '' ||
    filters.truckType !== 'All' ||
    String(filters.minTonnage).trim() !== '' ||
    filters.availableDate !== '';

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
              id="filter-route-from"
              type="text"
              value={filters.routeFrom}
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
              value={filters.routeTo}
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
              value={filters.truckType}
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
              value={filters.minTonnage}
              onChange={(e) => onFilterChange('minTonnage', e.target.value)}
              placeholder="e.g. 18"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold text-[#1E293B] bg-[#F8FAFC]"
            />
          </div>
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
              value={filters.availableDate}
              onChange={(e) => onFilterChange('availableDate', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold text-[#1E293B] bg-[#F8FAFC]"
            />
          </div>
        </div>
      </div>

      {/* Results Count + Reset Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <p className="text-sm font-bold text-slate-600">
          Showing <span className="text-[#1E293B] font-extrabold">{filteredCount}</span>
          {typeof totalCount === 'number' ? ` of ${totalCount}` : ''} {itemLabel}
        </p>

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
    </section>
  );
}

/**
 * Temporary browser preview/test view for validating SearchFilterBar, useListingFilter,
 * mockListings, and EmptyListingState across both Lorries and Loads.
 */
export function SearchFilterPreview() {
  const [datasetMode, setDatasetMode] = useState('lorries');
  const activeDataset = datasetMode === 'lorries' ? mockLorries : mockLoads;
  const { filters, setFilter, resetFilters, filteredListings } =
    useListingFilter(activeDataset);

  const statusStyles = {
    Available: 'bg-green-100 text-[#16A34A]',
    Requested: 'bg-orange-100 text-[#F97316]',
    Matched: 'bg-sky-100 text-sky-800',
    'In-Transit': 'bg-amber-100 text-amber-900',
    Delivered: 'bg-slate-200 text-slate-700',
  };

  return (
    <div className="space-y-6">
      <section className="bg-[#1E293B] text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Load &amp; Lorry Search Preview
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Test multi-criteria filtering across mock Lorries and Loads before Member 3 card integration.
          </p>
        </div>

        <div className="inline-flex bg-slate-800 border border-slate-700 rounded-xl p-1 self-start sm:self-center">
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
            <span>Lorries ({mockLorries.length})</span>
          </button>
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
            <span>Loads ({mockLoads.length})</span>
          </button>
        </div>
      </section>

      <SearchFilterBar
        filters={filters}
        onFilterChange={setFilter}
        onResetFilters={resetFilters}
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
          {filteredListings.map((item) => {
            const fareNet =
              typeof item.fareEstimate === 'object' && item.fareEstimate !== null
                ? item.fareEstimate.netPayable
                : Number(item.fareEstimate || 0);

            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-md bg-slate-100 text-[#1E293B]">
                    {item.id} • {item.truckType}
                  </span>
                  <span
                    className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                      statusStyles[item.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
                    <span>{item.routeFrom}</span>
                    <ArrowRight className="w-4 h-4 text-[#F97316] shrink-0" />
                    <span>{item.routeTo}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                    <span>{item.capacityTons} Tons</span>
                    <span>•</span>
                    <span>Avail: {item.availableDate}</span>
                    {typeof item.verified === 'boolean' && (
                      <>
                        <span>•</span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            item.verified ? 'text-[#16A34A]' : 'text-amber-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {item.verified ? 'Verified' : 'Unverified'}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">Est. Net Fare</span>
                  <span className="text-base font-extrabold text-[#1E293B]">
                    {formatINR(fareNet)}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
