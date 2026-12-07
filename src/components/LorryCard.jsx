import React from 'react';
import {
  CheckCircle2,
  MapPin,
  Gauge,
  CircleDot,
  Calendar,
  FileCheck2,
  IndianRupee,
} from 'lucide-react';
import { calculateEMI, formatINR, formatIndianNumber } from '../utils/finance';
import { t } from '../i18n/translations';

export default function LorryCard({
  truck,
  lang,
  onViewReport,
  onMakeOffer,
  readOnly = false,
}) {
  // Default quick EMI preview: 20% down payment, 48 months, 11.5% p.a.
  const defaultDownPayment = truck.askingPriceLakhs * 0.2;
  const emiPreview = calculateEMI(truck.askingPriceLakhs, defaultDownPayment, 48, 11.5);

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow overflow-hidden flex flex-col">
      {/* Truck Image + Verified Badge */}
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        <img
          src={truck.image}
          alt={truck.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {/* Top-left Mediator Verified Badge */}
        {truck.verified && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#16A34A] text-white text-xs font-extrabold tracking-wide shadow-md">
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            <span>✓ {t(lang, 'badgeVerified')}</span>
          </div>
        )}
        {/* Bottom-right Wheel Type Pill */}
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#1E293B]/90 text-white text-xs font-bold backdrop-blur-xs">
          {truck.wheelType} • {truck.bodyType}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {/* Title & Registration */}
        <div className="mb-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {truck.brand} • {truck.regNumber}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A] bg-green-50 border border-green-200 px-2 py-0.5 rounded-md">
              {truck.inspection.overallScore}
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-[#1E293B] leading-snug line-clamp-2">
            {truck.title}
          </h3>
        </div>

        {/* Key Outdoor-Readable Specs Grid */}
        <div className="grid grid-cols-2 gap-2.5 py-3 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 mb-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-slate-700 font-semibold">
            <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
            <span>{truck.year}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 font-semibold">
            <MapPin className="w-4 h-4 text-[#F97316] shrink-0" />
            <span className="truncate">{truck.location}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 font-semibold">
            <Gauge className="w-4 h-4 text-slate-500 shrink-0" />
            <span>{formatIndianNumber(truck.odometerKm)} km</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 font-semibold">
            <CircleDot className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>
              {truck.tyreLife}% {t(lang, 'tyreLife')}
            </span>
          </div>
        </div>

        {/* Asking Price & EMI Badge */}
        <div className="flex items-end justify-between gap-2 mb-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t(lang, 'askingPrice')}
            </p>
            <p className="text-2xl font-extrabold text-[#1E293B] tracking-tight">
              ₹{truck.askingPriceLakhs.toFixed(2).replace(/\.00$/, '')}{' '}
              <span className="text-base font-bold text-slate-600">
                {t(lang, 'lakhsSuffix')}
              </span>
            </p>
          </div>

          <div className="text-right">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              <IndianRupee className="w-3.5 h-3.5 text-[#F97316]" />
              {t(lang, 'estEmi')}: {formatINR(emiPreview.monthlyEMI)}
              {t(lang, 'perMonth')}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div
          className={`mt-auto grid gap-2.5 ${
            readOnly ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          <button
            type="button"
            onClick={() => onViewReport(truck)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border-2 border-[#1E293B] text-[#1E293B] hover:bg-[#1E293B] hover:text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4 shrink-0" />
            <span>{t(lang, 'btnViewReport')}</span>
          </button>

          {!readOnly && (
            <button
              type="button"
              onClick={() => onMakeOffer(truck)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <span>{t(lang, 'btnMakeOffer')}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
