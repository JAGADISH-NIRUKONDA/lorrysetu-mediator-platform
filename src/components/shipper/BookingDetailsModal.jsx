import React, { useEffect } from 'react';
import {
  X,
  Printer,
  MapPin,
  Package,
  Truck,
  IndianRupee,
  User,
} from 'lucide-react';
import BookingStatusBadge from './BookingStatusBadge';
import TripDetailsPanel from './TripDetailsPanel';

export default function BookingDetailsModal({ booking, onClose }) {
  useEffect(() => {
    if (!booking) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-details-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-wrap">
            <h3
              id="booking-details-title"
              className="text-lg font-extrabold tracking-tight"
            >
              Booking {booking.id}
            </h3>
            <BookingStatusBadge status={booking.status} />
            {booking.paymentStatus && (
              <BookingStatusBadge status={booking.paymentStatus} type="payment" />
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer print:hidden"
            aria-label="Close booking details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Route & Freight */}
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Route • Load {booking.loadId}
                </p>
                <p className="text-base font-extrabold text-[#1E293B]">
                  {booking.pickupLocation} → {booking.deliveryLocation}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Booked: {booking.bookingDate} • Pickup: {booking.pickupDate} • ETA:{' '}
                  {booking.expectedDeliveryDate}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Freight Amount
              </p>
              <p className="text-lg font-extrabold text-[#1E293B] inline-flex items-center gap-0.5">
                <IndianRupee className="w-4 h-4 text-[#F97316]" />
                {Number(booking.freightAmount || 0).toLocaleString('en-IN')}
              </p>
              {booking.paymentRef && (
                <p className="text-[11px] text-slate-500">
                  Ref: {booking.paymentRef}
                </p>
              )}
            </div>
          </div>

          {/* Load, Vehicle & Owner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <Package className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Goods</span>
              </div>
              <p className="font-bold text-[#1E293B]">{booking.material}</p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <Truck className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Assigned Lorry</span>
              </div>
              <p className="font-bold text-[#1E293B]">
                {booking.vehicleNumber || 'Pending Assignment'}
              </p>
              <p className="text-xs text-slate-500">
                {booking.lorryModel || 'Standard Carrier'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <User className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Lorry Owner</span>
              </div>
              <p className="font-bold text-[#1E293B]">
                {booking.ownerName || 'Mediator Verified'}
              </p>
            </div>
          </div>

          {/* Trip Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Trip Details & Milestones
            </h4>
            <TripDetailsPanel trip={booking.trip} />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-[#1E293B] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#F97316]" />
            <span>Print Booking Summary</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
