import React from 'react';
import { History, ArrowRight, IndianRupee } from 'lucide-react';
import BookingStatusBadge from './BookingStatusBadge';

export default function RecentBookingsSection({
  bookings = [],
  onViewAllBookings,
}) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Recent Bookings
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Latest confirmed lorry bookings and freight settlements
          </p>
        </div>
        {onViewAllBookings && (
          <button
            type="button"
            onClick={onViewAllBookings}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#F97316] hover:text-[#EA580C] cursor-pointer"
          >
            <span>View Bookings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="p-8 text-center flex flex-col items-center justify-center">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2.5">
            <History className="w-5 h-5" />
          </div>
          <p className="text-sm font-extrabold text-[#1E293B]">
            No bookings yet
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            Confirmed lorry bookings will appear here once a load is matched.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {bookings.slice(0, 4).map((b) => (
            <div
              key={b.id}
              className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/80 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#1E293B]">
                  {b.id} • {b.pickupLocation} → {b.deliveryLocation}
                </p>
                <p className="text-xs text-slate-500">{b.bookingDate}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-bold text-[#1E293B] inline-flex items-center">
                  <IndianRupee className="w-3.5 h-3.5 text-[#F97316]" />
                  {Number(b.freightAmount || 0).toLocaleString('en-IN')}
                </span>
                <BookingStatusBadge status={b.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
