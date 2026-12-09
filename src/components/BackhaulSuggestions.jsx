import React, { useMemo } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Package,
  Sparkles,
  Truck,
  Weight,
} from 'lucide-react';
import { useMediator } from '../context/MediatorContext';
import { findReturnLoads } from '../utils/backhaulFinder';
import { formatINR } from '../utils/finance';

const ELIGIBLE_BOOKING_STATUSES = new Set(['Matched', 'In-Transit']);

export default function BackhaulSuggestions({ booking, lorry, loads: loadsProp }) {
  const { loads: contextLoads } = useMediator();
  const loads = loadsProp ?? contextLoads;

  const isEligibleStatus = Boolean(
    booking && ELIGIBLE_BOOKING_STATUSES.has(booking.status)
  );

  const returnLoads = useMemo(() => {
    if (!isEligibleStatus) return [];
    return findReturnLoads(booking, loads, lorry).slice(0, 3);
  }, [isEligibleStatus, booking, loads, lorry]);

  if (!isEligibleStatus) {
    return null;
  }

  return (
    <section className="space-y-3" aria-label="Backhaul Return Load Suggestions">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <ArrowLeftRight className="w-3.5 h-3.5 text-[#F97316]" />
          <span>Return Load Opportunities</span>
        </h3>
        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#1E293B] text-[11px] font-extrabold">
          {returnLoads.length} found
        </span>
      </div>

      {returnLoads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-4 text-center">
          <p className="text-xs font-semibold text-slate-600">
            No Requested return loads are currently available from{' '}
            <span className="font-extrabold text-[#1E293B]">
              {booking.routeTo || 'this destination'}
            </span>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {returnLoads.map((item) => {
            const netFare =
              item.fareEstimate && typeof item.fareEstimate === 'object'
                ? item.fareEstimate.netPayable
                : Number(item.fareEstimate || 0);

            return (
              <article
                key={item.id || `${item.routeFrom}-${item.routeTo}-${item.capacityTons}`}
                className={`rounded-xl border p-3.5 space-y-2 ${
                  item.isDirectReturn
                    ? 'border-[#16A34A]/50 bg-green-50/40'
                    : 'border-slate-200 bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#1E293B]">
                    <span>{item.routeFrom}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#F97316] shrink-0" />
                    <span>{item.routeTo}</span>
                  </div>

                  {item.isDirectReturn && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#16A34A] text-white text-[11px] font-extrabold shrink-0">
                      <Sparkles className="w-3 h-3" />
                      <span>Direct Return</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
                  <div className="flex flex-wrap items-center gap-3">
                    {item.id && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#1E293B]">
                        <Package className="w-3.5 h-3.5 text-slate-500" />
                        {item.id}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-slate-500" />
                      {item.truckType}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Weight className="w-3.5 h-3.5 text-slate-500" />
                      {item.capacityTons} Tons
                    </span>
                  </div>

                  {netFare > 0 && (
                    <span className="font-extrabold text-[#1E293B]">
                      {formatINR(netFare)}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
