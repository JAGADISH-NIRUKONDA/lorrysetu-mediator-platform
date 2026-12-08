import React from 'react';
import { Package, Eye, PlusCircle, ArrowRight } from 'lucide-react';

const STATUS_BADGE_MAP = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-100 text-sky-800 border-sky-200',
  'In Transit': 'bg-orange-100 text-orange-800 border-orange-200',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

export default function RecentLoadsSection({
  loads = [],
  onViewDetails,
  onPostLoad,
  onViewAllLoads,
}) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-[#1E293B]">Recent Loads</h3>
          <p className="text-xs text-slate-500 font-medium">
            Latest freight postings and their current dispatch status
          </p>
        </div>

        {loads.length > 0 && onViewAllLoads && (
          <button
            type="button"
            onClick={onViewAllLoads}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#F97316] hover:text-[#EA580C] cursor-pointer"
          >
            <span>View My Loads</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {loads.length === 0 ? (
        <div className="p-8 sm:p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <Package className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-extrabold text-[#1E293B]">
            No loads posted yet
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            Post your first load to start receiving verified carrier quotes and tracking shipments.
          </p>
          {onPostLoad && (
            <button
              type="button"
              onClick={onPostLoad}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post New Load</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Load ID</th>
                  <th className="py-3 px-4">Pickup Location</th>
                  <th className="py-3 px-4">Delivery Location</th>
                  <th className="py-3 px-4">Material</th>
                  <th className="py-3 px-4">Weight</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loads.map((load) => {
                  const badgeCls =
                    STATUS_BADGE_MAP[load.status] ||
                    'bg-slate-100 text-slate-700 border-slate-200';
                  return (
                    <tr
                      key={load.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-bold text-[#1E293B] whitespace-nowrap">
                        {load.id}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {load.pickupLocation}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {load.deliveryLocation}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {load.material}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {load.weight}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeCls}`}
                        >
                          {load.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewDetails && onViewDetails(load)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#F97316] hover:text-[#F97316] text-xs font-bold text-[#1E293B] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-slate-100">
            {loads.map((load) => {
              const badgeCls =
                STATUS_BADGE_MAP[load.status] ||
                'bg-slate-100 text-slate-700 border-slate-200';
              return (
                <div key={load.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1E293B]">
                      {load.id}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeCls}`}
                    >
                      {load.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    {load.pickupLocation} → {load.deliveryLocation}
                  </p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {load.material} • {load.weight}
                    </span>
                    <button
                      type="button"
                      onClick={() => onViewDetails && onViewDetails(load)}
                      className="inline-flex items-center gap-1 font-bold text-[#F97316] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
