import React, { useMemo, useState } from 'react';
import {
  Truck,
  Package,
  Route,
  IndianRupee,
  Download,
  CheckCircle2,
} from 'lucide-react';
import { useMediator } from '../context/MediatorContext';
import { downloadBookingsCsv } from '../utils/exportBookingsCsv';
import { formatINR } from '../utils/finance';

export default function MediatorStatsBar() {
  const { lorries, loads, bookings } = useMediator();
  const [exportNotice, setExportNotice] = useState('');

  const stats = useMemo(() => {
    const availableVerifiedLorries = lorries.filter(
      (l) => l.verified === true && l.status === 'Available'
    ).length;

    const activeRequestedLoads = loads.filter(
      (l) => l.status === 'Requested'
    ).length;

    const tripsInTransitOrDelivered = bookings.filter(
      (b) => b.status === 'In-Transit' || b.status === 'Delivered'
    ).length;

    const totalCommissionEarned = bookings.reduce((sum, b) => {
      const fee = Number(b.fareEstimate?.mediatorFee || 0);
      return sum + (Number.isFinite(fee) ? fee : 0);
    }, 0);

    return {
      availableVerifiedLorries,
      activeRequestedLoads,
      tripsInTransitOrDelivered,
      totalCommissionEarned,
    };
  }, [lorries, loads, bookings]);

  const hasBookings = bookings.length > 0;

  const handleExportCsv = () => {
    const result = downloadBookingsCsv(bookings);
    if (result.ok) {
      setExportNotice(`Downloaded ${result.filename}`);
      setTimeout(() => setExportNotice(''), 3500);
    }
  };

  return (
    <section className="space-y-3" aria-label="Mediator Freight KPIs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600">
            Live Dispatch &amp; Commission Overview
          </h2>
          {exportNotice && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-100 text-[#16A34A] text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {exportNotice}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={!hasBookings}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors ${
            hasBookings
              ? 'bg-[#1E293B] hover:bg-slate-800 text-white shadow-xs cursor-pointer'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Download className="w-4 h-4 text-[#F97316]" />
          <span>Export Bookings CSV</span>
        </button>
      </div>

      {/* 4 Responsive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Available Verified Lorries
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
              {stats.availableVerifiedLorries}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-green-50 border border-green-200 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5 text-[#16A34A]" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Requested Loads
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#F97316]">
              {stats.activeRequestedLoads}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5 text-[#F97316]" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Trips In-Transit / Delivered
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
              {stats.tripsInTransitOrDelivered}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
            <Route className="w-5 h-5 text-sky-700" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 border-[#F97316]/40 p-4 shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Mediator Commission
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#16A34A]">
              {formatINR(stats.totalCommissionEarned)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5 text-[#F97316]" />
          </div>
        </div>
      </div>
    </section>
  );
}
