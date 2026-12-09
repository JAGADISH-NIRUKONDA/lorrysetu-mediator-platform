import React, { useMemo, useState } from 'react';
import {
  Truck,
  Handshake,
  IndianRupee,
  CheckCircle2,
  Clock,
  Calculator,
  X,
  Lock,
} from 'lucide-react';
import {
  calculateMediatorCommission,
  formatINR,
  formatIndianNumber,
} from '../utils/finance';
import { t } from '../i18n/translations';
import ActivityFeedPanel from './ActivityFeedPanel';
import { useMediator } from '../context/MediatorContext';
import TripStatusTracker from './TripStatusTracker';

export default function MediatorAdmin({
  lang,
  activeTrucksCount,
  pendingInspections,
  negotiations,
  closedDeals,
  onApprovePending,
  onLockDeal,
}) {
  const { bookings } = useMediator();
  const [selectedNeg, setSelectedNeg] = useState(null);
  const [agreedPriceLakhs, setAgreedPriceLakhs] = useState(0);

  const totalCommissionEarned = useMemo(
    () => closedDeals.reduce((sum, d) => sum + d.totalEarningsINR, 0),
    [closedDeals]
  );

  const openLockModal = (neg) => {
    const suggested = Number(
      ((neg.askingPriceLakhs + neg.offerPriceLakhs) / 2).toFixed(2)
    );
    setAgreedPriceLakhs(suggested);
    setSelectedNeg(neg);
  };

  const commissionPreview = useMemo(
    () => calculateMediatorCommission(agreedPriceLakhs),
    [agreedPriceLakhs]
  );

  const handleConfirmLock = (e) => {
    e.preventDefault();
    if (!selectedNeg) return;
    onLockDeal(selectedNeg.id, Number(agreedPriceLakhs));
    setSelectedNeg(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-[#1E293B] text-white rounded-2xl p-5 sm:p-6 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {t(lang, 'adminTitle')}
        </h1>
        <p className="mt-1.5 text-sm text-slate-300 max-w-3xl">
          {t(lang, 'adminSubtitle')}
        </p>
      </section>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t(lang, 'kpiActiveLorries')}
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#1E293B]">
              {activeTrucksCount}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
            <Truck className="w-6 h-6 text-[#1E293B]" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t(lang, 'kpiDealsClosed')}
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#16A34A]">
              {closedDeals.length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
            <Handshake className="w-6 h-6 text-[#16A34A]" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 border-[#F97316]/40 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t(lang, 'kpiTotalCommission')}
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#F97316]">
              {formatINR(totalCommissionEarned)}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
            <IndianRupee className="w-6 h-6 text-[#F97316]" />
          </div>
        </div>
      </section>

      {/* Pending Inspections Queue */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F8FAFC]">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#F97316]" />
            <span>{t(lang, 'pendingQueueTitle')}</span>
          </h2>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-orange-100 text-[#F97316]">
            {pendingInspections.length} Pending
          </span>
        </div>

        {pendingInspections.length === 0 ? (
          <div className="p-6 text-center text-sm font-bold text-slate-500">
            {t(lang, 'pendingEmpty')}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {pendingInspections.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={item.image}
                    alt={`${item.brand} ${item.model}`}
                    className="w-20 h-14 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.regNumber}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {item.submittedAt}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#1E293B] mt-1">
                      {item.brand} {item.model} {item.wheelType}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 font-semibold">
                      {item.ownerName} • {item.location} •{' '}
                      {formatIndianNumber(item.odometerKm)} km • Tyre {item.tyreLife}% •{' '}
                      <span className="text-[#1E293B] font-extrabold">
                        ₹{item.expectedPriceLakhs} L
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onApprovePending(item.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white font-extrabold text-sm shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t(lang, 'btnApprovePublish')}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Buyer-Seller Negotiations Table */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F8FAFC]">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <Handshake className="w-5 h-5 text-[#1E293B]" />
            <span>{t(lang, 'negotiationsTitle')}</span>
          </h2>
          <span className="text-xs font-bold text-slate-500">
            2% Commission + ₹2,000 Inspection Fee
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">{t(lang, 'colLorry')}</th>
                <th className="py-3 px-4">{t(lang, 'colParties')}</th>
                <th className="py-3 px-4">{t(lang, 'colAsking')}</th>
                <th className="py-3 px-4">{t(lang, 'colOffer')}</th>
                <th className="py-3 px-4">{t(lang, 'colStatus')}</th>
                <th className="py-3 px-4 text-right">{t(lang, 'colAction')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {negotiations.map((neg) => {
                const isLocked = neg.status === 'Deal Locked';
                return (
                  <tr key={neg.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-[#1E293B]">
                        {neg.lorryTitle}
                      </div>
                      <div className="text-xs text-slate-500 font-semibold">
                        {neg.location} • {neg.updatedAt}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-xs font-semibold text-slate-600">
                        Seller: <span className="text-[#1E293B]">{neg.sellerName}</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-600 mt-0.5">
                        Buyer: <span className="text-[#1E293B]">{neg.buyerName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#1E293B] whitespace-nowrap">
                      ₹{neg.askingPriceLakhs.toFixed(2)} L
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#F97316] whitespace-nowrap">
                      ₹{neg.offerPriceLakhs.toFixed(2)} L
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold ${
                          isLocked
                            ? 'bg-green-100 text-[#16A34A]'
                            : neg.status === 'New Offer'
                            ? 'bg-orange-100 text-[#F97316]'
                            : 'bg-slate-100 text-[#1E293B]'
                        }`}
                      >
                        {isLocked
                          ? t(lang, 'dealLockedBadge')
                          : neg.status === 'New Offer'
                          ? t(lang, 'statusNewOffer')
                          : t(lang, 'statusNegotiating')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {isLocked ? (
                        <span className="text-xs font-extrabold text-[#16A34A]">
                          ✓ {formatINR(neg.earnedINR)}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openLockModal(neg)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition-colors"
                        >
                          <Calculator className="w-3.5 h-3.5 text-[#F97316]" />
                          <span>{t(lang, 'btnLockDeal')}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ActivityFeedPanel defaultOpen />

      {/* Active Freight Trip Lifecycle Section */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F8FAFC]">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#F97316]" />
            <span>Active Trip Bookings ({bookings.length})</span>
          </h2>
          <span className="text-xs font-bold text-slate-500">
            Requested → Matched → In-Transit → Delivered
          </span>
        </div>

        <div className="p-4 sm:p-5">
          {bookings.length === 0 ? (
            <p className="text-sm font-semibold text-slate-500 text-center py-4">
              No active matched trips yet. Match a Requested load in the Search &amp; Filter tab to track its trip lifecycle here.
            </p>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <TripStatusTracker key={b.bookingRef} booking={b} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lock Deal & Commission Calculator Modal */}
      {selectedNeg && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#1E293B] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold">{t(lang, 'lockModalTitle')}</h3>
                <p className="text-xs text-slate-300">{selectedNeg.lorryTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNeg(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmLock} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <span className="text-slate-500 font-semibold">Seller Asking</span>
                  <div className="text-base font-extrabold text-[#1E293B]">
                    ₹{selectedNeg.askingPriceLakhs.toFixed(2)} L
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-orange-50 border border-orange-200">
                  <span className="text-orange-800 font-semibold">Buyer Offer</span>
                  <div className="text-base font-extrabold text-[#F97316]">
                    ₹{selectedNeg.offerPriceLakhs.toFixed(2)} L
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'finalAgreedPrice')}
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="1"
                  required
                  value={agreedPriceLakhs}
                  onChange={(e) => setAgreedPriceLakhs(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1E293B] text-lg font-extrabold text-[#1E293B]"
                />
              </div>

              {/* Commission Breakdown */}
              <div className="bg-[#1E293B] text-white rounded-xl p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-300">Deal Value</span>
                  <span className="font-bold">
                    {formatINR(commissionPreview.dealValueINR)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">{t(lang, 'commission2Pct')}</span>
                  <span className="font-bold">
                    {formatINR(commissionPreview.commissionINR)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">{t(lang, 'inspectionFeeLabel')}</span>
                  <span className="font-bold">
                    {formatINR(commissionPreview.inspectionFeeINR)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-700 flex justify-between items-center">
                  <span className="font-extrabold text-white">
                    {t(lang, 'totalMediatorEarn')}
                  </span>
                  <span className="text-xl font-extrabold text-[#F97316]">
                    {formatINR(commissionPreview.totalEarningsINR)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white font-extrabold text-sm shadow-sm cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{t(lang, 'confirmLockDeal')}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
