import React from 'react';

const DRIVER_STATUS_STYLES = {
  Available: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Assigned: 'bg-sky-100 text-sky-800 border-sky-200',
  'On Trip': 'bg-orange-100 text-orange-800 border-orange-200',
  'On Leave': 'bg-amber-100 text-amber-800 border-amber-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function DriverStatusBadge({ status }) {
  const cls =
    DRIVER_STATUS_STYLES[status] ||
    'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
