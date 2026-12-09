import React from 'react';

const BOOKING_STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-100 text-sky-800 border-sky-200',
  'In Transit': 'bg-orange-100 text-orange-800 border-orange-200',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

const PAYMENT_STATUS_STYLES = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Partial: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function BookingStatusBadge({ status, type = 'booking' }) {
  const map =
    type === 'payment' ? PAYMENT_STATUS_STYLES : BOOKING_STATUS_STYLES;
  const cls = map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
