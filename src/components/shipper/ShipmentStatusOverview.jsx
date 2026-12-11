import React from 'react';
import { Activity, PackageOpen } from 'lucide-react';

const STATUS_CONFIG = [
  { key: 'pending', label: 'Pending', barColor: 'bg-amber-500', dotColor: 'bg-amber-500' },
  { key: 'confirmed', label: 'Confirmed', barColor: 'bg-sky-500', dotColor: 'bg-sky-500' },
  { key: 'inTransit', label: 'In Transit', barColor: 'bg-[#F97316]', dotColor: 'bg-[#F97316]' },
  { key: 'delivered', label: 'Delivered', barColor: 'bg-emerald-500', dotColor: 'bg-emerald-500' },
  { key: 'cancelled', label: 'Cancelled', barColor: 'bg-rose-500', dotColor: 'bg-rose-500' },
];

export default function ShipmentStatusOverview({ statusCounts = {} }) {
  const total = STATUS_CONFIG.reduce(
    (sum, item) => sum + (Number(statusCounts[item.key]) || 0),
    0
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Shipment Status Overview
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Distribution across all recorded shipments
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#1E293B] flex items-center justify-center shrink-0">
          <Activity className="w-4 h-4" />
        </div>
      </div>

      {total === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
          <PackageOpen className="w-8 h-8 text-slate-400 mb-2" />
          <p className="text-sm font-bold text-[#1E293B]">No shipment data yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Status counts and percentages will appear here once you post a load or confirm a booking.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {STATUS_CONFIG.map((item) => {
            const count = Number(statusCounts[item.key]) || 0;
            const pct = Math.round((count / total) * 100);
            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <div className="flex items-center gap-2 text-[#1E293B]">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.dotColor}`} />
                    <span>{item.label}</span>
                  </div>
                  <span className="text-slate-600">
                    {count} <span className="text-slate-400 font-semibold">({pct}%)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.barColor} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
