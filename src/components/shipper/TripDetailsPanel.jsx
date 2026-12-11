import React from 'react';
import { Truck, Calendar, MapPin } from 'lucide-react';
import ShipmentTimeline from './ShipmentTimeline';

export default function TripDetailsPanel({ trip }) {
  if (!trip) {
    return (
      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-500">
        Trip details are not yet available for this booking.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <p className="font-bold uppercase tracking-wider text-slate-400">
            Trip Reference
          </p>
          <p className="font-extrabold text-[#1E293B] mt-0.5">{trip.tripId}</p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Vehicle</span>
          </p>
          <p className="font-bold text-[#1E293B] mt-0.5">
            {trip.vehicleNumber || 'Pending Assignment'}
          </p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Schedule</span>
          </p>
          <p className="font-bold text-[#1E293B] mt-0.5">
            {trip.pickupDate} → {trip.expectedDeliveryDate}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
        <MapPin className="w-4 h-4 text-[#F97316]" />
        <span>
          {trip.pickupLocation} → {trip.deliveryLocation} ({trip.currentStatus})
        </span>
      </div>

      <ShipmentTimeline
        currentStatus={trip.currentStatus}
        milestoneHistory={trip.milestones || []}
      />
    </div>
  );
}
