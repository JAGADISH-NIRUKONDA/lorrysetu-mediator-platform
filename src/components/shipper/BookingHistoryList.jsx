import React from 'react';
import { Eye, MapPin, Truck, Calendar, IndianRupee } from 'lucide-react';
import BookingStatusBadge from './BookingStatusBadge';

export default function BookingHistoryList({ bookings = [], onSelectBooking }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Booking / Load</th>
              <th className="py-3.5 px-4">Route</th>
              <th className="py-3.5 px-4">Material & Lorry</th>
              <th className="py-3.5 px-4">Dates</th>
              <th className="py-3.5 px-4">Freight</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-4 px-5 align-top whitespace-nowrap">
                  <p className="font-extrabold text-[#1E293B]">{b.id}</p>
                  <p className="text-xs text-slate-500">Load: {b.loadId}</p>
                  <p className="text-[11px] text-slate-400">{b.bookingDate}</p>
                </td>
                <td className="py-4 px-4 align-top">
                  <p className="font-bold text-[#1E293B]">{b.pickupLocation}</p>
                  <p className="text-xs text-slate-500">→ {b.deliveryLocation}</p>
                </td>
                <td className="py-4 px-4 align-top">
                  <p className="font-semibold text-[#1E293B]">{b.material}</p>
                  <p className="text-xs text-slate-500">
                    {b.vehicleNumber || 'Lorry pending'}
                  </p>
                </td>
                <td className="py-4 px-4 align-top whitespace-nowrap text-xs text-slate-600">
                  <p>Pickup: {b.pickupDate}</p>
                  <p>ETA: {b.expectedDeliveryDate}</p>
                </td>
                <td className="py-4 px-4 align-top whitespace-nowrap">
                  <p className="font-bold text-[#1E293B]">
                    ₹{Number(b.freightAmount || 0).toLocaleString('en-IN')}
                  </p>
                  {b.paymentStatus && (
                    <div className="mt-1">
                      <BookingStatusBadge status={b.paymentStatus} type="payment" />
                    </div>
                  )}
                </td>
                <td className="py-4 px-4 align-top whitespace-nowrap">
                  <BookingStatusBadge status={b.status} />
                </td>
                <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSelectBooking(b)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Details</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden divide-y divide-slate-100">
        {bookings.map((b) => (
          <div key={b.id} className="p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-[#1E293B]">{b.id}</p>
                <p className="text-xs text-slate-500">
                  Load {b.loadId} • Booked {b.bookingDate}
                </p>
              </div>
              <BookingStatusBadge status={b.status} />
            </div>

            <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
              <MapPin className="w-4 h-4 text-[#F97316] shrink-0" />
              <span>
                {b.pickupLocation} → {b.deliveryLocation}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  {b.vehicleNumber || 'Lorry pending'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{b.pickupDate}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-[#1E293B] inline-flex items-center">
                  <IndianRupee className="w-3.5 h-3.5 text-[#F97316]" />
                  {Number(b.freightAmount || 0).toLocaleString('en-IN')}
                </span>
                {b.paymentStatus && (
                  <BookingStatusBadge status={b.paymentStatus} type="payment" />
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectBooking(b)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Details</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
