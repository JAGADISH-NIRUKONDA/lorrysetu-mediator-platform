import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';

export const SHIPMENT_MILESTONES = [
  'Booking Confirmed',
  'Vehicle Assigned',
  'Vehicle Reached Pickup',
  'Goods Loaded',
  'In Transit',
  'Reached Destination',
  'Goods Delivered',
];

export default function ShipmentTrackingFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  pickupDateFilter,
  onPickupDateChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#F97316]" />
          <span>Filter Shipments</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#F97316] hover:text-[#EA580C] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search shipment ID or route..."
            aria-label="Search shipments"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by shipment status"
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
        >
          <option value="All">All Statuses</option>
          {SHIPMENT_MILESTONES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={pickupDateFilter}
          onChange={(e) => onPickupDateChange(e.target.value)}
          aria-label="Filter by pickup date"
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
        />
      </div>
    </section>
  );
}
