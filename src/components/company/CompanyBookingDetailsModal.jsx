import React, { useEffect } from 'react';
import { X, MapPin, Truck, User, Calendar, IndianRupee, Package } from 'lucide-react';
import { formatINR } from '../../utils/finance';

const VALID_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Assigned', 'Cancelled'],
  Assigned: ['Picked Up', 'Cancelled'],
  'Picked Up': ['In Transit'],
  'In Transit': ['Delivered'],
  Delivered: ['Completed'],
  Completed: [],
  Cancelled: [],
};

export default function CompanyBookingDetailsModal({
  booking,
  onClose,
  onUpdateStatus,
}) {
  useEffect(() => {
    if (!booking) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [booking, onClose]);

  if (!booking) return null;

  const nextStatuses = VALID_TRANSITIONS[booking.status] || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-booking-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between">
          <div>
            <h3 id="company-booking-title" className="text-lg font-extrabold">
              Booking {booking.id}
            </h3>
            <p className="text-xs text-slate-300">Status: {booking.status}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close booking details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Route</p>
                <p className="font-extrabold text-[#1E293B]">
                  {booking.pickupLocation} → {booking.deliveryLocation}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-bold uppercase text-slate-400">Amount</p>
              <p className="font-extrabold text-[#1E293B] inline-flex items-center gap-1">
                <IndianRupee className="w-4 h-4 text-[#F97316]" />
                {formatINR(booking.amount || 0)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <p className="font-bold uppercase text-slate-400 flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Cargo & Weight</span>
              </p>
              <p className="font-bold text-[#1E293B]">{booking.cargo}</p>
              <p className="text-slate-500">
                {booking.weight} • {booking.vehicleType}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <p className="font-bold uppercase text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Schedule</span>
              </p>
              <p className="font-bold text-[#1E293B]">
                {booking.pickupDate} → {booking.deliveryDate}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <p className="font-bold uppercase text-slate-400 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Assigned Truck & Driver</span>
              </p>
              <p className="font-bold text-[#1E293B]">
                {booking.assignedTruck || 'Unassigned'}
              </p>
              <p className="text-slate-500">
                {booking.assignedDriver || 'Driver pending'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <p className="font-bold uppercase text-slate-400 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Shipper</span>
              </p>
              <p className="font-bold text-[#1E293B]">
                {booking.customerName || 'Verified Shipper'}
              </p>
            </div>
          </div>

          {nextStatuses.length > 0 && onUpdateStatus && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold uppercase text-slate-500">
                Update Booking Status
              </p>
              <div className="flex flex-wrap gap-2">
                {nextStatuses.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onUpdateStatus(booking.id, st)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      st === 'Cancelled'
                        ? 'border border-rose-200 text-rose-600 hover:bg-rose-50'
                        : 'bg-[#F97316] hover:bg-[#EA580C] text-white'
                    }`}
                  >
                    Mark as {st}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
