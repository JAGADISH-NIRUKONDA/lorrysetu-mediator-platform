import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  IndianRupee,
  Copy,
  Check,
  Truck,
  Package,
  MessageCircle,
} from 'lucide-react';
import { useMediator } from '../context/MediatorContext';
import {
  buildDispatchSummary,
  formatBookingDuration,
} from '../utils/bookingTimeline';
import { buildWhatsAppLink, maskPhoneNumber } from '../utils/dispatchLinks';
import { formatINR } from '../utils/finance';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import BackhaulSuggestions from './BackhaulSuggestions';

const STATUS_BADGES = {
  Requested: 'bg-orange-100 text-[#F97316]',
  Matched: 'bg-sky-100 text-sky-800',
  'In-Transit': 'bg-amber-100 text-amber-900',
  Delivered: 'bg-green-100 text-[#16A34A]',
  Cancelled: 'bg-red-100 text-red-700',
};

function formatTimelineDate(isoTimestamp) {
  if (!isoTimestamp) return 'N/A';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function BookingDetailDrawer({ booking, lorry, load, onClose }) {
  const { cancelBooking } = useMediator();
  const [copied, setCopied] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    setCopied(false);
    setIsCancelling(false);
    setCancelReason('');
    setCancelError('');
  }, [booking?.bookingRef, booking?.status]);

  useKeyboardShortcuts({
    onEscape: () => {
      if (booking && onClose) {
        onClose();
      }
    },
  });

  if (!booking) return null;

  const canCancel = booking.status === 'Matched';
  const isCancelled = booking.status === 'Cancelled';
  const routeFrom =
    booking.routeFrom || load?.routeFrom || lorry?.routeFrom || 'N/A';
  const routeTo = booking.routeTo || load?.routeTo || lorry?.routeTo || 'N/A';
  const truckType =
    booking.truckType || load?.truckType || lorry?.truckType || 'N/A';
  const capacityTons =
    booking.capacityTons ?? load?.capacityTons ?? lorry?.capacityTons ?? 0;

  const statusLogs = Array.isArray(booking.statusLogs) ? booking.statusLogs : [];
  const elapsedDuration = formatBookingDuration(statusLogs);

  const fareObj =
    booking.fareEstimate && typeof booking.fareEstimate === 'object'
      ? booking.fareEstimate
      : null;
  const baseFreight = fareObj ? Number(fareObj.baseFreight || 0) : 0;
  const commissionRate = fareObj ? Number(fareObj.commissionRate ?? 0.08) : 0.08;
  const mediatorFee = fareObj ? Number(fareObj.mediatorFee || 0) : 0;
  const fuelSurcharge = fareObj ? Number(fareObj.fuelSurcharge || 0) : 0;
  const netPayable = fareObj
    ? Number(fareObj.netPayable || 0)
    : Number(booking.fareEstimate || 0);

  const contactPhone =
    lorry?.driverPhone ||
    lorry?.phone ||
    booking.driverPhone ||
    booking.phone ||
    load?.shipperPhone ||
    load?.phone ||
    '';
  const maskedPhone = contactPhone ? maskPhoneNumber(contactPhone) : '';
  const dispatchSummary = buildDispatchSummary(booking, lorry, load);
  const whatsappUrl = buildWhatsAppLink(contactPhone, dispatchSummary);

  const handleCopySummary = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(dispatchSummary);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = dispatchSummary;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  const handleConfirmCancel = (e) => {
    e.preventDefault();
    setCancelError('');
    const result = cancelBooking(booking.bookingRef, cancelReason);
    if (!result?.ok) {
      setCancelError(result?.error || 'Unable to cancel this booking.');
      return;
    }
    setIsCancelling(false);
    setCancelReason('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Booking details for ${booking.bookingRef}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) {
          onClose();
        }
      }}
    >
      <aside className="bg-white w-full max-w-lg h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Drawer Header */}
        <div className="bg-[#1E293B] text-white px-5 py-4 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base sm:text-lg font-extrabold tracking-wide">
                {booking.bookingRef}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                  STATUS_BADGES[booking.status] || 'bg-slate-200 text-slate-800'
                }`}
              >
                {booking.status}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <span>{routeFrom}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#F97316]" />
              <span>{routeTo}</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-300">
              {truckType} • {capacityTons} Tons
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            aria-label="Close booking details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {isCancelled && (
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-extrabold"
              aria-label="Cancellation reason"
            >
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                Cancelled: {booking.cancellationReason || 'Cancelled by mediator'}
              </span>
            </div>
          )}

          {/* Matched Entities Summary */}
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Assigned Load</span>
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#1E293B]">
                {booking.loadId || load?.id || 'N/A'}
              </p>
              <p className="text-xs font-semibold text-slate-600">
                {capacityTons} Tons • {truckType}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Assigned Lorry</span>
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#1E293B]">
                {booking.lorryId || lorry?.id || 'N/A'}
              </p>
              <p className="text-xs font-semibold text-slate-600">
                {lorry?.verified ? 'Verified Partner' : 'Partner Fleet'}
                {maskedPhone ? ` • ${maskedPhone}` : ''}
              </p>
            </div>
          </section>

          {/* Vertical Timestamped Lifecycle Log */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Lifecycle Status Log
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-[#1E293B] text-xs font-extrabold">
                <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Elapsed: {elapsedDuration}</span>
              </span>
            </div>

            {statusLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-4 text-xs font-semibold text-slate-500 text-center">
                No lifecycle timestamps recorded yet.
              </div>
            ) : (
              <ol className="relative border-l-2 border-[#16A34A]/40 ml-3 space-y-4 pl-5 py-1">
                {statusLogs.map((entry, idx) => {
                  const isLatest = idx === statusLogs.length - 1;
                  const isCancelLog = entry.status === 'Cancelled';
                  return (
                    <li key={`${entry.status}-${idx}`} className="relative">
                      <span
                        className={`absolute -left-[27px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center ${
                          isCancelLog
                            ? 'bg-red-600 text-white ring-4 ring-red-100'
                            : isLatest
                              ? 'bg-[#16A34A] text-white ring-4 ring-green-100'
                              : 'bg-green-100 text-[#16A34A] border border-[#16A34A]'
                        }`}
                      >
                        {isCancelLog ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#1E293B]">
                          {entry.status}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {formatTimelineDate(entry.timestamp)}
                        </span>
                      </div>
                      {entry.reason && (
                        <p className="mt-0.5 text-xs font-semibold text-red-700">
                          Reason: {entry.reason}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Itemized Fare & Commission Breakdown */}
          <section className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <IndianRupee className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Fare &amp; Commission Breakdown</span>
            </h3>

            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600">Base Freight</span>
                <span className="font-bold text-[#1E293B]">
                  {formatINR(baseFreight)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="font-semibold text-slate-600">
                  Mediator Commission ({Math.round(commissionRate * 100)}%)
                </span>
                <span className="font-bold text-[#F97316]">
                  + {formatINR(mediatorFee)}
                </span>
              </div>

              {fuelSurcharge > 0 && (
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-600">
                    Fuel Surcharge
                  </span>
                  <span className="font-bold text-amber-700">
                    + {formatINR(fuelSurcharge)}
                  </span>
                </div>
              )}

              <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
                <span className="font-extrabold text-[#1E293B]">Net Payable</span>
                <span className="text-xl font-extrabold text-[#16A34A]">
                  {formatINR(netPayable)}
                </span>
              </div>
            </div>
          </section>
          {/* Inline Match Cancellation Confirmation (only when status === "Matched") */}
          {canCancel && isCancelling && (
            <form
              onSubmit={handleConfirmCancel}
              className="rounded-xl bg-red-50/80 border border-red-200 p-3.5 space-y-2.5"
            >
              <label
                htmlFor="booking-cancel-reason"
                className="block text-xs font-extrabold uppercase tracking-wider text-red-800"
              >
                Cancellation Reason
              </label>
              <input
                id="booking-cancel-reason"
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Driver unavailable, Shipper rescheduled"
                className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus:border-red-400 focus:outline-none"
              />

              {cancelError && (
                <p className="text-xs font-bold text-red-700 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{cancelError}</span>
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsCancelling(false);
                    setCancelError('');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Keep Match
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
                >
                  Confirm Cancellation
                </button>
              </div>
            </form>
          )}

          {/* Backhaul Return-Load Opportunities */}
          <BackhaulSuggestions booking={booking} lorry={lorry} />
        </div>

        {/* Drawer Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-extrabold text-sm transition-colors cursor-pointer ${
              copied
                ? 'bg-[#16A34A] text-white'
                : 'bg-[#F97316] hover:bg-[#EA580C] text-white shadow-xs'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Dispatch Summary</span>
              </>
            )}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm shadow-xs transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send via WhatsApp</span>
          </a>

          {canCancel && !isCancelling && (
            <button
              type="button"
              onClick={() => setIsCancelling(true)}
              className="px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm transition-colors cursor-pointer"
            >
              Cancel Match
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
