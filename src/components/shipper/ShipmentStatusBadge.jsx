import React from 'react';

const SHIPMENT_STATUS_STYLES = {
  'Booking Confirmed': 'bg-sky-100 text-sky-800 border-sky-200',
  'Vehicle Assigned': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'Vehicle Reached Pickup': 'bg-violet-100 text-violet-800 border-violet-200',
  'Goods Loaded': 'bg-amber-100 text-amber-800 border-amber-200',
  'In Transit': 'bg-orange-100 text-orange-800 border-orange-200',
  'Reached Destination': 'bg-teal-100 text-teal-800 border-teal-200',
  'Goods Delivered': 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export default function ShipmentStatusBadge({ status }) {
  const cls =
    SHIPMENT_STATUS_STYLES[status] ||
    'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
