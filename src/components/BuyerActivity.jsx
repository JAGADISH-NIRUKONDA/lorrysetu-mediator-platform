import React from 'react';
import {
  IndianRupee,
  CalendarCheck,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
} from 'lucide-react';
import { t } from '../i18n/translations';
import { formatINR } from '../utils/finance';

export default function BuyerActivity({
  lang,
  offers,
  yardVisits,
  onBrowseMarketplace,
}) {
  const getOfferStatusBadge = (status) => {
    if (status === 'Deal Locked') {
      return {
        label: t(lang, 'dealLockedBadge'),
        cls: 'bg-green-100 text-[#16A34A] border border-green-200',
      };
    }
    return {
      label: t(lang, 'statusPendingMediator'),
      cls: 'bg-orange-100 text-[#F97316] border border-orange-200',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-[#1E293B] text-white rounded-2xl p-5 sm:p-6 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {t(lang, 'buyerActivityTitle')}
        </h1>
        <p className="mt-1.5 text-sm text-slate-300 max-w-3xl">
          {t(lang, 'buyerActivitySub')}
        </p>
      </section>

      {/* Price Offers Section */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-[#F97316]" />
            <span>{t(lang, 'buyerOffersHeading')}</span>
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-[#1E293B]">
            {offers.length}
          </span>
        </div>

        {offers.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <Truck className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">{t(lang, 'noBuyerOffers')}</p>
            <button
              type="button"
              onClick={onBrowseMarketplace}
              className="px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs cursor-pointer"
            >
              {t(lang, 'tabBrowseLorries')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {offers.map((offer) => {
              const badge = getOfferStatusBadge(offer.status);
              return (
                <div
                  key={offer.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold ${badge.cls}`}
                      >
                        {offer.status === 'Deal Locked' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{badge.label}</span>
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {offer.updatedAt}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#1E293B]">
                      {offer.lorryTitle}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                      <span>{offer.location}</span>
                      <span>•</span>
                      <span>Seller: {offer.sellerName}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-slate-500">
                        {t(lang, 'askingPrice')}
                      </p>
                      <p className="text-sm font-extrabold text-slate-700">
                        ₹{offer.askingPriceLakhs.toFixed(2)} L
                      </p>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-orange-50 border border-orange-200">
                      <p className="text-[11px] font-bold uppercase text-orange-800">
                        {t(lang, 'yourOfferLabel')}
                      </p>
                      <p className="text-base font-extrabold text-[#F97316]">
                        ₹{offer.offerPriceLakhs.toFixed(2)} L
                      </p>
                    </div>
                    {offer.earnedINR && (
                      <div className="text-xs font-bold text-[#16A34A]">
                        Fee: {formatINR(offer.earnedINR)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Scheduled Yard Visits Section */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-[#16A34A]" />
            <span>{t(lang, 'buyerVisitsHeading')}</span>
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-green-100 text-[#16A34A]">
            {yardVisits.length}
          </span>
        </div>

        {yardVisits.length === 0 ? (
          <div className="p-8 text-center text-sm font-bold text-slate-500">
            {t(lang, 'noBuyerVisits')}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {yardVisits.map((visit) => (
              <div
                key={visit.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-green-100 text-[#16A34A] border border-green-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t(lang, 'statusScheduled')}</span>
                  </span>
                  <h3 className="text-base font-extrabold text-[#1E293B]">
                    {visit.lorryTitle}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                    <span>{visit.yardName}</span>
                  </p>
                </div>

                <div className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 shrink-0">
                  <p className="text-[11px] font-bold uppercase text-slate-500">
                    {t(lang, 'visitDateSlotLabel')}
                  </p>
                  <p className="text-sm font-extrabold text-[#1E293B]">
                    {visit.date} • {visit.slot}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
