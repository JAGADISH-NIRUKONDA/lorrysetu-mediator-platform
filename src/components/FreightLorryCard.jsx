import React from 'react';
import {
  Truck,
  ArrowRight,
  Calendar,
  Weight,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { formatINR } from '../utils/finance';

const STATUS_BADGES = {
  Available: 'bg-green-100 text-[#16A34A]',
  Requested: 'bg-orange-100 text-[#F97316]',
  Matched: 'bg-sky-100 text-sky-800',
  'In-Transit': 'bg-amber-100 text-amber-900',
  Delivered: 'bg-slate-200 text-slate-700',
};

/**
 * Placeholder wrapper card for Member 3's Freight Lorry Card template.
 * Strictly accepts the agreed listing schema props so Member 3's card can drop in seamlessly.
 */
export default function FreightLorryCard({
  id,
  truckType,
  capacityTons,
  routeFrom,
  routeTo,
  availableDate,
  fareEstimate,
  status,
  verified,
}) {
  const netFare =
    typeof fareEstimate === 'object' && fareEstimate !== null
      ? fareEstimate.netPayable
      : Number(fareEstimate || 0);

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-md bg-slate-100 text-[#1E293B]">
          <Truck className="w-3.5 h-3.5 text-[#F97316]" />
          <span>
            {id ? `${id} • ` : ''}
            {truckType}
          </span>
        </span>

        <span
          className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
            STATUS_BADGES[status] || 'bg-slate-100 text-slate-700'
          }`}
        >
          {status}
        </span>
      </div>

      <div>
        <div className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
          <span>{routeFrom}</span>
          <ArrowRight className="w-4 h-4 text-[#F97316] shrink-0" />
          <span>{routeTo}</span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Weight className="w-3.5 h-3.5 text-slate-500" />
            {capacityTons} Tons
          </span>
          {availableDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {availableDate}
            </span>
          )}
          {typeof verified === 'boolean' && (
            <span
              className={`inline-flex items-center gap-1 font-bold ${
                verified ? 'text-[#16A34A]' : 'text-amber-700'
              }`}
            >
              {verified ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5" />
              )}
              {verified ? 'Verified Lorry' : 'Pending Verification'}
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-500">Est. Net Fare</span>
        <span className="text-base font-extrabold text-[#1E293B]">
          {formatINR(netFare)}
        </span>
      </div>
    </article>
  );
}
