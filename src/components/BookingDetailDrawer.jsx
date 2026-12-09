import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowRight,
  Clock,
  CheckCircle2,
  IndianRupee,
  Copy,
  Check,
  Truck,
  Package,
  MessageCircle,
} from 'lucide-react';
import {
  buildDispatchSummary,
  formatBookingDuration,
} from '../utils/bookingTimeline';
import { buildWhatsAppLink, maskPhoneNumber } from '../utils/dispatchLinks';
import { formatINR } from '../utils/finance';

const STATUS_BADGES = {
  Requested: 'bg-orange-100 text-[#F97316]',
  Matched: 'bg-sky-100 text-sky-800',
  'In-Transit': 'bg-amber-100 text-amber-900',
  Delivered: 'bg-green-100 text-[#16A34A]',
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
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [booking?.bookingRef]);

  if (!booking) return null;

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
                  return (
                    <li key={`${entry.status}-${idx}`} className="relative">
                      <span
                        className={`absolute -left-[27px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center ${
                          isLatest
                            ? 'bg-[#16A34A] text-white ring-4 ring-green-100'
                            : 'bg-green-100 text-[#16A34A] border border-[#16A34A]'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#1E293B]">
                          {entry.status}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {formatTimelineDate(entry.timestamp)}
                        </span>
                      </div>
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
