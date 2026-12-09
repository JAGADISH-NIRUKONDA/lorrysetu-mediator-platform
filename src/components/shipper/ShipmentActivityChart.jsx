import React from 'react';
import { BarChart3 } from 'lucide-react';

const DEMO_WEEKLY_ACTIVITY = [
  { day: 'Mon', count: 2 },
  { day: 'Tue', count: 4 },
  { day: 'Wed', count: 3 },
  { day: 'Thu', count: 5 },
  { day: 'Fri', count: 4 },
  { day: 'Sat', count: 2 },
  { day: 'Sun', count: 1 },
];

export default function ShipmentActivityChart({ data }) {
  const isDemo = !data || data.length === 0;
  const series = isDemo ? DEMO_WEEKLY_ACTIVITY : data;
  const maxVal = Math.max(...series.map((d) => d.count), 1);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Weekly Shipment Activity
            </h3>
            {isDemo && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                Demo Preview Data
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {isDemo
              ? 'Sample weekly dispatch volume (connects to live loads once posted)'
              : 'Shipments dispatched over the last 7 days'}
          </p>
        </div>

        <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#1E293B] flex items-center justify-center shrink-0">
          <BarChart3 className="w-4 h-4" />
        </div>
      </div>

      {/* Lightweight CSS Bar Chart */}
      <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-36 pt-4 px-1">
        {series.map((item) => {
          const heightPct = Math.max(12, Math.round((item.count / maxVal) * 100));
          return (
            <div
              key={item.day}
              className="flex flex-col items-center justify-end h-full gap-1.5 group"
            >
              <span className="text-[11px] font-bold text-slate-500 group-hover:text-[#1E293B] transition-colors">
                {item.count}
              </span>
              <div className="w-full max-w-[28px] flex-1 flex items-end bg-slate-100 rounded-lg overflow-hidden">
                <div
                  className="w-full bg-[#F97316] group-hover:bg-[#EA580C] rounded-t-md transition-all duration-300"
                  style={{ height: `${heightPct}%` }}
                  title={`${item.day}: ${item.count} shipments`}
                />
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
