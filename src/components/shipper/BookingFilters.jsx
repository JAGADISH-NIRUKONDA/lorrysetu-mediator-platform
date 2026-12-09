import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';

const BOOKING_STATUSES = [
  'All',
  'Pending',
  'Confirmed',
  'In Transit',
  'Completed',
  'Cancelled',
];

const PAYMENT_STATUSES = ['All', 'Paid', 'Partial', 'Pending'];

export default function BookingFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  paymentFilter,
  onPaymentChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  sortBy,
  onSortChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3 print:hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#F97316]" />
          <span>Search & Filter Bookings</span>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search booking ID, load ID, vehicle, route..."
            aria-label="Search bookings"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by booking status"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All Booking Statuses' : s}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => onPaymentChange(e.target.value)}
          aria-label="Filter by payment status"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p === 'All' ? 'All Payment Statuses' : `Payment: ${p}`}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => onFromDateChange(e.target.value)}
          aria-label="From booking date"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        />

        <div className="flex gap-2">
          <input
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            aria-label="To booking date"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
          />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort bookings"
            className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>
    </section>
  );
}
