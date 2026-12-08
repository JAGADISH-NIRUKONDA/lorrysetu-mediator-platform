import React from 'react';
import { MapPin, Truck, Calendar, Eye, Clock } from 'lucide-react';
import ShipmentStatusBadge from './ShipmentStatusBadge';

export default function ShipmentList({ shipments = [], onSelectShipment }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {shipments.map((shipment) => (
        <article
          key={shipment.id}
          className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-[#1E293B]">
                  {shipment.id}
                </p>
                {shipment.lastUpdated && (
                  <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    Updated: {shipment.lastUpdated}
                  </p>
                )}
              </div>
              <ShipmentStatusBadge status={shipment.status} />
            </div>

            <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
              <MapPin className="w-4 h-4 text-[#F97316] shrink-0" />
              <span>
                {shipment.pickupLocation} → {shipment.deliveryLocation}
              </span>
            </div>

            <p className="text-xs font-medium text-slate-600">
              {shipment.goodsDescription} • {shipment.weight}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  {shipment.vehicleNumber
                    ? `${shipment.vehicleNumber} (${shipment.lorryType || 'Lorry'})`
                    : 'Vehicle assignment pending'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {shipment.pickupDate} → {shipment.expectedDeliveryDate}
                </span>
              </div>
            </div>

            {shipment.driverName && (
              <p className="text-xs text-slate-500">
                Driver: <strong className="text-[#1E293B]">{shipment.driverName}</strong>
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400">
              Live GPS: Unavailable (Milestone mode)
            </span>
            <button
              type="button"
              onClick={() => onSelectShipment(shipment)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Track Details</span>
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
