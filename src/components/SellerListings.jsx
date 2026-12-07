import React from 'react';
import {
  Truck,
  Clock,
  CheckCircle2,
  MapPin,
  PlusCircle,
  IndianRupee,
  Handshake,
} from 'lucide-react';
import { formatIndianNumber } from '../utils/finance';
import { t } from '../i18n/translations';

export default function SellerListings({
  lang,
  publishedTrucks,
  pendingTrucks,
  receivedOffers,
  onAddNewLorry,
}) {
  const totalCount = publishedTrucks.length + pendingTrucks.length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-[#1E293B] text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t(lang, 'sellerListingsTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
            {t(lang, 'sellerListingsSub')}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddNewLorry}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm shadow-sm cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t(lang, 'tabListNewLorry')}</span>
        </button>
      </section>

      {/* Listed Lorries (Pending + Published) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#1E293B]" />
            <span>{t(lang, 'tabMyListedLorries')}</span>
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-[#1E293B]">
            {totalCount}
          </span>
        </div>

        {totalCount === 0 ? (
          <div className="p-8 text-center space-y-3">
            <Truck className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">{t(lang, 'noSellerLorries')}</p>
            <button
              type="button"
              onClick={onAddNewLorry}
              className="px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs cursor-pointer"
            >
              {t(lang, 'tabListNewLorry')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {/* Pending Physical Inspection */}
            {pendingTrucks.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-orange-50/30"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={item.image}
                    alt={`${item.brand} ${item.model}`}
                    className="w-24 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-orange-100 text-[#F97316] border border-orange-200">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{t(lang, 'statusPendingInspection')}</span>
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {item.regNumber}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#1E293B] mt-1">
                      {item.brand} {item.model} {item.wheelType}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                        {item.location}
                      </span>
                      <span>•</span>
                      <span>{formatIndianNumber(item.odometerKm)} km</span>
                      <span>•</span>
                      <span>Tyre {item.tyreLife}%</span>
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="text-[11px] font-bold uppercase text-slate-500">
                    {t(lang, 'askingPrice')}
                  </p>
                  <p className="text-xl font-extrabold text-[#1E293B]">
                    ₹{Number(item.expectedPriceLakhs).toFixed(2)} L
                  </p>
                </div>
              </div>
            ))}

            {/* Published & Verified */}
            {publishedTrucks.map((truck) => (
              <div
                key={truck.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={truck.image}
                    alt={truck.title}
                    className="w-24 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-green-100 text-[#16A34A] border border-green-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t(lang, 'statusPublishedVerified')}</span>
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {truck.regNumber}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#1E293B] mt-1">
                      {truck.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                        {truck.location}
                      </span>
                      <span>•</span>
                      <span>{formatIndianNumber(truck.odometerKm)} km</span>
                      <span>•</span>
                      <span>Tyre {truck.tyreLife}%</span>
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="text-[11px] font-bold uppercase text-slate-500">
                    {t(lang, 'askingPrice')}
                  </p>
                  <p className="text-xl font-extrabold text-[#1E293B]">
                    ₹{truck.askingPriceLakhs.toFixed(2)} L
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Buyer Offers Received */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <Handshake className="w-5 h-5 text-[#F97316]" />
            <span>{t(lang, 'receivedOffersHeading')}</span>
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-orange-100 text-[#F97316]">
            {receivedOffers.length}
          </span>
        </div>

        {receivedOffers.length === 0 ? (
          <div className="p-6 text-center text-sm font-bold text-slate-500">
            {t(lang, 'noOffersOnTrucks')}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {receivedOffers.map((offer) => (
              <div
                key={offer.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                        offer.status === 'Deal Locked'
                          ? 'bg-green-100 text-[#16A34A]'
                          : 'bg-orange-100 text-[#F97316]'
                      }`}
                    >
                      {offer.status === 'Deal Locked'
                        ? t(lang, 'dealLockedBadge')
                        : t(lang, 'statusPendingMediator')}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {offer.updatedAt}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#1E293B] mt-1">
                    {offer.lorryTitle}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600">
                    Buyer: <span className="text-[#1E293B]">{offer.buyerName}</span> •{' '}
                    {offer.location}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200">
                    <p className="text-[11px] font-bold uppercase text-amber-900">
                      {t(lang, 'colOffer')}
                    </p>
                    <p className="text-base font-extrabold text-[#F97316] flex items-center gap-0.5">
                      <IndianRupee className="w-4 h-4" />
                      {offer.offerPriceLakhs.toFixed(2)} L
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
