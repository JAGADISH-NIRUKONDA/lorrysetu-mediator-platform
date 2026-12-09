import React, { useMemo, useState } from 'react';
import {
  X,
  Truck,
  CheckCircle2,
  ArrowRight,
  MapPin,
  IndianRupee,
  AlertCircle,
  Handshake,
  Sparkles,
} from 'lucide-react';
import { useMediator } from '../context/MediatorContext';
import { calculateFreight, MAX_DISTANCE_KM } from '../utils/fareCalculator';
import { rankLorriesForLoad } from '../utils/matchRanker';
import { formatINR } from '../utils/finance';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

export default function MatchModal({ load, onClose, onMatched }) {
  const { lorries, matchLorryToLoad } = useMediator();

  const compatibleLorries = useMemo(() => {
    if (!load) return [];
    return rankLorriesForLoad(load, lorries);
  }, [lorries, load]);

  const [selectedLorryId, setSelectedLorryId] = useState(
    () => compatibleLorries[0]?.id || ''
  );
  const [distanceKm, setDistanceKm] = useState(() =>
    String(load?.fareEstimate?.distanceKm || 280)
  );
  const [submitError, setSubmitError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const farePreview = useMemo(
    () =>
      calculateFreight({
        distanceKm,
        weightTons: load?.capacityTons,
        truckType: load?.truckType,
      }),
    [distanceKm, load]
  );

  useKeyboardShortcuts({
    onEscape: () => {
      if (load && onClose) {
        onClose();
      }
    },
  });

  if (!load) return null;

  const commissionPercent = Math.round(farePreview.commissionRate * 100);

  const isSelectedLorryValid = compatibleLorries.some(
    (lorry) => lorry.id === selectedLorryId
  );
  const isLoadEligible = load.status === 'Requested';

  const handleConfirmMatch = (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!isLoadEligible) {
      setSubmitError(`Load ${load.id} is already ${load.status} and cannot be matched again.`);
      return;
    }

    if (!isSelectedLorryValid) {
      setSubmitError('Please select a verified available lorry to match.');
      return;
    }

    const result = matchLorryToLoad(selectedLorryId, load.id, distanceKm);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setConfirmedBooking(result.booking);
    if (onMatched) {
      onMatched(result.booking);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#1E293B] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#F97316]">
              Mediator Matching Desk
            </p>
            <h3 className="text-lg font-extrabold flex items-center gap-2 mt-0.5">
              <span>{load.id}</span>
              <span className="text-slate-400">•</span>
              <span>{load.routeFrom}</span>
              <ArrowRight className="w-4 h-4 text-[#F97316]" />
              <span>{load.routeTo}</span>
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Requested: {load.truckType} • {load.capacityTons} Tons • {load.availableDate}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            aria-label="Close match modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {confirmedBooking ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-green-50 border-2 border-[#16A34A] p-5 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                <h4 className="text-lg font-extrabold text-[#1E293B]">
                  Match Confirmed!
                </h4>
                <p className="text-xs font-semibold text-slate-600">
                  Both Load <span className="font-extrabold text-[#1E293B]">{confirmedBooking.loadId}</span> and Lorry{' '}
                  <span className="font-extrabold text-[#1E293B]">{confirmedBooking.lorryId}</span> are now marked as{' '}
                  <span className="font-extrabold text-[#16A34A]">Matched</span>.
                </p>
                <div className="pt-2">
                  <span className="inline-block px-3.5 py-1.5 rounded-xl bg-[#1E293B] text-white text-sm font-extrabold tracking-wide">
                    Booking Ref: {confirmedBooking.bookingRef}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-600">Base Freight</span>
                  <span className="font-bold text-[#1E293B]">
                    {formatINR(confirmedBooking.fareEstimate.baseFreight)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-600">
                    Mediator Fee ({Math.round(confirmedBooking.fareEstimate.commissionRate * 100)}%)
                  </span>
                  <span className="font-bold text-[#F97316]">
                    {formatINR(confirmedBooking.fareEstimate.mediatorFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between">
                  <span className="font-extrabold text-[#1E293B]">Net Payable</span>
                  <span className="text-lg font-extrabold text-[#16A34A]">
                    {formatINR(confirmedBooking.fareEstimate.netPayable)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white font-extrabold text-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirmMatch} className="space-y-5">
              {/* Compatible Verified Lorries */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Compatible Verified Available Lorries ({compatibleLorries.length})
                  </label>
                </div>

                {compatibleLorries.length === 0 ? (
                  <div className="rounded-xl border-2 border-dashed border-slate-300 p-5 text-center text-sm font-semibold text-slate-600">
                    No verified &amp; available lorries currently match this load&apos;s truck type or tonnage.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {compatibleLorries.map((lorry, index) => {
                      const isSelected = selectedLorryId === lorry.id;
                      const isTopMatch = index === 0 && lorry.matchScore > 0;

                      return (
                        <label
                          key={lorry.id}
                          className={`flex flex-col gap-2 p-3.5 rounded-xl border-2 cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-[#F97316] bg-orange-50/50'
                              : isTopMatch
                              ? 'border-[#16A34A]/60 bg-green-50/30 hover:border-[#16A34A]'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <input
                                type="radio"
                                name="selectedLorry"
                                value={lorry.id}
                                checked={isSelected}
                                onChange={() => setSelectedLorryId(lorry.id)}
                                className="mt-1 accent-[#F97316]"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-extrabold text-[#1E293B] inline-flex items-center gap-1">
                                    <Truck className="w-4 h-4 text-[#F97316]" />
                                    {lorry.id} • {lorry.truckType}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-[#16A34A]">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Verified
                                  </span>
                                  {isTopMatch && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#16A34A] text-white shadow-xs">
                                      <Sparkles className="w-3 h-3" />
                                      Best Match
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-semibold text-slate-600 mt-1">
                                  {lorry.routeFrom} → {lorry.routeTo} • {lorry.capacityTons} Tons • Avail {lorry.availableDate}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`text-xs font-extrabold px-2.5 py-1 rounded-lg shrink-0 ${
                                lorry.matchScore >= 80
                                  ? 'bg-green-100 text-[#16A34A]'
                                  : lorry.matchScore >= 50
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {lorry.matchScore}% Match
                            </span>
                          </div>

                          {Array.isArray(lorry.matchReasons) &&
                            lorry.matchReasons.length > 0 && (
                              <div className="pl-7 flex flex-wrap gap-1.5">
                                {lorry.matchReasons.map((reason) => (
                                  <span
                                    key={reason}
                                    className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-[#1E293B] border border-slate-200"
                                  >
                                    {reason}
                                  </span>
                                ))}
                              </div>
                            )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Distance Input */}
              <div>
                <label
                  htmlFor="match-distance-km"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Trip Distance (km)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#F97316] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="match-distance-km"
                    type="number"
                    min="1"
                    max={MAX_DISTANCE_KM}
                    step="any"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    className="w-full pl-10 pr-12 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B] bg-[#F8FAFC]"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-500">
                    km
                  </span>
                </div>
              </div>

              {/* Live Fare Estimate Preview */}
              <div className="bg-[#1E293B] text-white rounded-xl p-4 space-y-2.5 text-sm">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-300 pb-1 border-b border-slate-700">
                  <IndianRupee className="w-4 h-4 text-[#F97316]" />
                  <span>Fare Estimate Preview ({load.capacityTons} Tons • {load.truckType})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Base Freight</span>
                  <span className="font-bold">{formatINR(farePreview.baseFreight)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">
                    Mediator Fee ({commissionPercent}%)
                  </span>
                  <span className="font-bold text-[#F97316]">
                    {formatINR(farePreview.mediatorFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-700 flex justify-between items-center">
                  <span className="font-extrabold">Net Payable</span>
                  <span className="text-xl font-extrabold text-[#16A34A]">
                    {formatINR(farePreview.netPayable)}
                  </span>
                </div>
              </div>

              {(submitError ||
                !isLoadEligible ||
                (!farePreview.isValid && farePreview.error)) && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {submitError ||
                      (!isLoadEligible
                        ? `Load ${load.id} is currently ${load.status} and cannot be matched.`
                        : farePreview.error)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    !isLoadEligible ||
                    !isSelectedLorryValid ||
                    !farePreview.isValid
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-xs cursor-pointer transition-colors"
                >
                  <Handshake className="w-4 h-4" />
                  <span>Confirm Match</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
