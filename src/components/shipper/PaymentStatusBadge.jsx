import React from 'react';

const PAYMENT_STATUS_STYLES = {
  Paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Failed: 'bg-rose-100 text-rose-800 border-rose-200',
  Refunded: 'bg-sky-100 text-sky-800 border-sky-200',
};

export default function PaymentStatusBadge({ status }) {
  const cls =
    PAYMENT_STATUS_STYLES[status] ||
    'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
