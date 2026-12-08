import React from 'react';
import { Search, X } from 'lucide-react';

export const NOTIFICATION_CATEGORIES = [
  'All',
  'Booking updates',
  'Shipment status updates',
  'Load matching updates',
  'Payment updates',
  'Account and KYC updates',
  'General announcements',
];

export default function NotificationFilters({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  readFilter,
  onReadFilterChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notifications..."
            aria-label="Search notifications"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          {NOTIFICATION_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <select
            value={readFilter}
            onChange={(e) => onReadFilterChange(e.target.value)}
            aria-label="Filter by read status"
            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
          >
            <option value="all">All</option>
            <option value="unread">Unread only</option>
            <option value="read">Read only</option>
          </select>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-[#F97316] cursor-pointer"
              title="Clear filters"
              aria-label="Clear notification filters"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
