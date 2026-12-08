import React from 'react';
import { Eye, Edit3, XCircle, Truck, Copy } from 'lucide-react';

export function canEditLoad(status) {
  return status === 'Draft' || status === 'Open' || status === 'Pending';
}

export function canCancelLoad(status) {
  return (
    status === 'Draft' ||
    status === 'Open' ||
    status === 'Pending' ||
    status === 'Matched'
  );
}

export function canTrackLoad(status) {
  return status === 'Booking Confirmed' || status === 'In Transit';
}

export default function LoadActions({
  load,
  onViewDetails,
  onEdit,
  onCancel,
  onTrack,
  onDuplicate,
  compact = false,
}) {
  const editable = canEditLoad(load.status);
  const cancellable = canCancelLoad(load.status);
  const trackable = canTrackLoad(load.status);

  const btnBase = compact
    ? 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer'
    : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer';

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => onViewDetails(load)}
        className={`${btnBase} border border-slate-200 hover:border-[#1E293B] text-[#1E293B] bg-white`}
        title="View load details"
      >
        <Eye className="w-3.5 h-3.5" />
        <span>Details</span>
      </button>

      {editable && onEdit && (
        <button
          type="button"
          onClick={() => onEdit(load)}
          className={`${btnBase} border border-slate-200 hover:border-[#F97316] hover:text-[#F97316] text-slate-700 bg-white`}
          title="Edit load"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>
      )}

      {trackable && onTrack && (
        <button
          type="button"
          onClick={() => onTrack(load)}
          className={`${btnBase} bg-[#F97316]/10 text-[#F97316] hover:bg-[#F97316] hover:text-white`}
          title="Track shipment"
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Track</span>
        </button>
      )}

      {onDuplicate && (
        <button
          type="button"
          onClick={() => onDuplicate(load)}
          className={`${btnBase} border border-slate-200 hover:bg-slate-100 text-slate-600 bg-white`}
          title="Duplicate load"
        >
          <Copy className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Duplicate</span>
        </button>
      )}

      {cancellable && onCancel && (
        <button
          type="button"
          onClick={() => onCancel(load)}
          className={`${btnBase} border border-rose-200 hover:bg-rose-50 text-rose-600 bg-white`}
          title="Cancel load"
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>
      )}
    </div>
  );
}
