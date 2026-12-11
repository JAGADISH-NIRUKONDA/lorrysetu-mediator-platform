import React, { useEffect } from 'react';
import {
  X,
  MapPin,
  Truck,
  Package,
  IndianRupee,
  LifeBuoy,
  Info,
} from 'lucide-react';
import ShipmentStatusBadge from './ShipmentStatusBadge';
import ShipmentTimeline from './ShipmentTimeline';

export default function ShipmentDetailsModal({
  shipment,
  onClose,
  onContactSupport,
}) {
  useEffect(() => {
    if (!shipment) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shipment, onClose]);

  if (!shipment) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shipment-details-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <h3
              id="shipment-details-title"
              className="text-lg font-extrabold tracking-tight truncate"
            >
              Shipment {shipment.id}
            </h3>
            <ShipmentStatusBadge status={shipment.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close shipment details"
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
                  Route
                </p>
                <p className="text-base font-extrabold text-[#1E293B]">
                  {shipment.pickupLocation} → {shipment.deliveryLocation}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pickup: {shipment.pickupDate} • Expected Delivery:{' '}
                  {shipment.expectedDeliveryDate}
                </p>
              </div>
            </div>
            {shipment.freightAmount && (
              <div className="text-left sm:text-right">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Freight
                </p>
                <p className="text-base font-extrabold text-[#1E293B] inline-flex items-center gap-0.5">
                  <IndianRupee className="w-4 h-4 text-[#F97316]" />
                  {Number(shipment.freightAmount).toLocaleString('en-IN')}
                </p>
              </div>
            )}
          </div>

          {/* Goods & Vehicle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <Package className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Goods & Weight</span>
              </div>
              <p className="font-bold text-[#1E293B]">
                {shipment.goodsDescription}
              </p>
              <p className="text-xs text-slate-500">{shipment.weight}</p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase">
                <Truck className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Vehicle & Driver</span>
              </div>
              <p className="font-bold text-[#1E293B]">
                {shipment.vehicleNumber || 'Pending Assignment'}
              </p>
              <p className="text-xs text-slate-500">
                {shipment.driverName
                  ? `Driver: ${shipment.driverName}`
                  : 'Driver details unavailable'}
              </p>
            </div>
          </div>

          {/* Location Notice */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
            <Info className="w-4 h-4 text-[#1E293B] shrink-0 mt-0.5" />
            <span>
              Live GPS location tracking is currently unavailable. Showing the
              latest verified shipment milestone below.
            </span>
          </div>

          {/* Timeline */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Milestone Timeline
            </h4>
            <ShipmentTimeline
              currentStatus={shipment.status}
              milestoneHistory={shipment.milestoneHistory}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          {onContactSupport && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onContactSupport();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-[#1E293B] transition-colors cursor-pointer"
            >
              <LifeBuoy className="w-4 h-4 text-[#F97316]" />
              <span>Contact Mediator Support</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
