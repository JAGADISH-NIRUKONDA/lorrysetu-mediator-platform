import React from 'react';

const STATUS_STYLES = {
  Draft: 'bg-slate-100 text-slate-700 border-slate-200',
  Open: 'bg-sky-100 text-sky-800 border-sky-200',
  Matched: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'Booking Confirmed': 'bg-teal-100 text-teal-800 border-teal-200',
  'In Transit': 'bg-orange-100 text-orange-800 border-orange-200',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
};

export default function LoadStatusBadge({ status }) {
  const cls =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
