import React from 'react';
import { Package, MapPin, Calendar, IndianRupee } from 'lucide-react';
import LoadStatusBadge from './LoadStatusBadge';
import LoadActions from './LoadActions';

export default function MyLoadsTable({
  loads = [],
  onViewDetails,
  onEdit,
  onCancel,
  onTrack,
  onDuplicate,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Load ID</th>
              <th className="py-3.5 px-4">Route</th>
              <th className="py-3.5 px-4">Material & Truck</th>
              <th className="py-3.5 px-4">Weight / Capacity</th>
              <th className="py-3.5 px-4">Pickup Date</th>
              <th className="py-3.5 px-4">Budget</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {loads.map((load) => (
              <tr
                key={load.id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="py-4 px-5 align-top whitespace-nowrap">
                  <p className="font-extrabold text-[#1E293B]">{load.id}</p>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {load.createdAtLabel || 'Today'}
                  </p>
                </td>
                <td className="py-4 px-4 align-top">
                  <p className="font-bold text-[#1E293B]">
                    {load.pickupLocation}
                  </p>
                  <p className="text-xs text-slate-500">
                    → {load.deliveryLocation}
                  </p>
                </td>
                <td className="py-4 px-4 align-top">
                  <p className="font-semibold text-[#1E293B]">{load.material}</p>
                  <p className="text-xs text-slate-500">{load.truckType}</p>
                </td>
                <td className="py-4 px-4 align-top whitespace-nowrap">
                  <p className="font-semibold text-[#1E293B]">{load.weight}</p>
                  <p className="text-xs text-slate-500">
                    {load.requiredCapacity || 'Standard'}
                  </p>
                </td>
                <td className="py-4 px-4 align-top whitespace-nowrap text-slate-700 font-medium">
                  {load.pickupDate}
                </td>
                <td className="py-4 px-4 align-top whitespace-nowrap font-bold text-[#1E293B]">
                  ₹{Number(load.budgetAmount || 0).toLocaleString('en-IN')}
                </td>
                <td className="py-4 px-4 align-top whitespace-nowrap">
                  <LoadStatusBadge status={load.status} />
                </td>
                <td className="py-4 px-5 align-top text-right">
                  <div className="flex justify-end">
                    <LoadActions
                      load={load}
                      compact
                      onViewDetails={onViewDetails}
                      onEdit={onEdit}
                      onCancel={onCancel}
                      onTrack={onTrack}
                      onDuplicate={onDuplicate}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile & Tablet Cards */}
      <div className="lg:hidden divide-y divide-slate-100">
        {loads.map((load) => (
          <div key={load.id} className="p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-sm font-extrabold text-[#1E293B]">
                  {load.id}
                </span>
                <span className="ml-2 text-xs text-slate-400">
                  {load.createdAtLabel || 'Today'}
                </span>
              </div>
              <LoadStatusBadge status={load.status} />
            </div>

            <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
              <MapPin className="w-4 h-4 text-[#F97316] shrink-0" />
              <span>
                {load.pickupLocation} → {load.deliveryLocation}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">
                  {load.material} ({load.weight})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{load.pickupDate}</span>
              </div>
              <div className="flex items-center gap-1.5 col-span-2 font-bold text-[#1E293B]">
                <IndianRupee className="w-3.5 h-3.5 text-[#F97316]" />
                <span>
                  ₹{Number(load.budgetAmount || 0).toLocaleString('en-IN')} •{' '}
                  {load.truckType}
                </span>
              </div>
            </div>

            <div className="pt-1">
              <LoadActions
                load={load}
                compact
                onViewDetails={onViewDetails}
                onEdit={onEdit}
                onCancel={onCancel}
                onTrack={onTrack}
                onDuplicate={onDuplicate}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
