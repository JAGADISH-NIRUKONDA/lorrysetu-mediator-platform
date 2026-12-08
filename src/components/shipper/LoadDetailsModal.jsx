import React, { useEffect } from 'react';
import {
  X,
  MapPin,
  Package,
  Truck,
  Calendar,
  IndianRupee,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import LoadStatusBadge from './LoadStatusBadge';
import LoadActions from './LoadActions';

export default function LoadDetailsModal({
  load,
  onClose,
  onEdit,
  onCancel,
  onTrack,
  onDuplicate,
}) {
  useEffect(() => {
    if (!load) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [load, onClose]);

  if (!load) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="load-details-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#1E293B] text-white">
          <div className="flex items-center gap-3 min-w-0">
            <h3
              id="load-details-title"
              className="text-lg font-extrabold tracking-tight truncate"
            >
              Load {load.id}
            </h3>
            <LoadStatusBadge status={load.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close load details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Route */}
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Route
                </p>
                <p className="text-base font-extrabold text-[#1E293B]">
                  {load.pickupLocation} → {load.deliveryLocation}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Expected Freight
              </p>
              <p className="text-base font-extrabold text-[#1E293B] inline-flex items-center gap-0.5">
                <IndianRupee className="w-4 h-4 text-[#F97316]" />
                {Number(load.budgetAmount || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <Package className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Material & Weight</span>
              </div>
              <p className="font-bold text-[#1E293B]">{load.material}</p>
              <p className="text-xs text-slate-500">
                {load.weight} • {load.requiredCapacity || 'Standard Capacity'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <Truck className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Truck Requirement</span>
              </div>
              <p className="font-bold text-[#1E293B]">{load.truckType}</p>
              <p className="text-xs text-slate-500">
                Created: {load.createdAtLabel || 'Recently'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <Calendar className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Pickup & Delivery Dates</span>
              </div>
              <p className="font-bold text-[#1E293B]">
                {load.pickupDate} → {load.deliveryDate}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Matched Lorry / Booking</span>
              </div>
              {load.matchedLorry ? (
                <>
                  <p className="font-bold text-[#1E293B]">{load.matchedLorry}</p>
                  <p className="text-xs text-slate-500">
                    Driver: {load.driverName || 'Assigned by Mediator'}
                  </p>
                </>
              ) : (
                <p className="text-xs text-slate-500">
                  Awaiting mediator lorry match
                </p>
              )}
            </div>
          </div>

          {load.instructions && (
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
              <strong className="font-bold">Instructions: </strong>
              {load.instructions}
            </div>
          )}

          {/* Status History */}
          {Array.isArray(load.statusHistory) && load.statusHistory.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Status History</span>
              </h4>
              <div className="space-y-2 border-l-2 border-slate-200 pl-3.5 ml-1.5">
                {load.statusHistory.map((entry, idx) => (
                  <div key={idx} className="text-xs">
                    <span className="font-bold text-[#1E293B]">{entry.status}</span>
                    <span className="text-slate-400"> • {entry.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <LoadActions
            load={load}
            onViewDetails={() => {}}
            onEdit={(l) => {
              onClose();
              onEdit && onEdit(l);
            }}
            onCancel={(l) => {
              onClose();
              onCancel && onCancel(l);
            }}
            onTrack={(l) => {
              onClose();
              onTrack && onTrack(l);
            }}
            onDuplicate={(l) => {
              onClose();
              onDuplicate && onDuplicate(l);
            }}
          />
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
