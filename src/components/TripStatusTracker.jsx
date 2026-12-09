import React, { useState } from 'react';
import {
  CheckCircle2,
  Truck,
  ArrowRight,
  PackageCheck,
  Clock,
  AlertCircle,
  Eye,
} from 'lucide-react';
import {
  useMediator,
  TRIP_STATUS_ORDER,
  getNextTripStatus,
} from '../context/MediatorContext';
import { formatINR } from '../utils/finance';

function formatLogTimestamp(isoTimestamp) {
  if (!isoTimestamp) return '';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

const NEXT_BUTTON_LABELS = {
  Matched: 'Mark Matched',
  'In-Transit': 'Mark In-Transit',
  Delivered: 'Mark Delivered',
};

export default function TripStatusTracker({
  booking: bookingProp,
  bookingRef,
  onViewDetails,
}) {
  const { bookings, advanceTripStatus } = useMediator();
  const [errorMessage, setErrorMessage] = useState('');

  const booking =
    bookingProp || bookings.find((b) => b.bookingRef === bookingRef);

  if (!booking) return null;

  const currentStageIndex = TRIP_STATUS_ORDER.indexOf(booking.status);
  const nextStatus = getNextTripStatus(booking.status);
  const isDelivered = booking.status === 'Delivered';

  const logsByStatus = new Map(
    (booking.statusLogs || []).map((entry) => [entry.status, entry.timestamp])
  );

  const handleAdvance = () => {
    setErrorMessage('');
    const result = advanceTripStatus(booking.bookingRef);
    if (!result.ok) {
      setErrorMessage(result.error);
    }
  };

  const buttonLabel = isDelivered
    ? 'Delivered'
    : NEXT_BUTTON_LABELS[nextStatus] || `Mark ${nextStatus}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
      {/* Top Booking Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#1E293B] text-white text-xs font-extrabold tracking-wide">
              {booking.bookingRef}
            </span>
            <span className="text-xs font-bold text-slate-600">
              Load {booking.loadId} ↔ Lorry {booking.lorryId}
            </span>
            <span className="text-xs font-extrabold text-[#16A34A]">
              {formatINR(booking.fareEstimate?.netPayable)}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-extrabold text-[#1E293B] flex items-center gap-1.5">
            <span>{booking.routeFrom}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F97316]" />
            <span>{booking.routeTo}</span>
            <span className="text-xs font-semibold text-slate-500 ml-1">
              • {booking.truckType} ({booking.capacityTons} Tons)
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onViewDetails && (
            <button
              type="button"
              onClick={onViewDetails}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 text-[#1E293B] hover:bg-slate-50 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#F97316]" />
              <span>View Details</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleAdvance}
            disabled={isDelivered}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors ${
              isDelivered
                ? 'bg-green-100 text-[#16A34A] border border-green-200 cursor-not-allowed'
                : 'bg-[#F97316] hover:bg-[#EA580C] text-white shadow-xs cursor-pointer'
            }`}
          >
            {isDelivered ? (
              <PackageCheck className="w-4 h-4" />
            ) : (
              <Truck className="w-4 h-4" />
            )}
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>

      {/* Horizontal 4-Stage Progress Stepper */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[520px] grid grid-cols-4 gap-2 relative">
          {TRIP_STATUS_ORDER.map((stage, idx) => {
            const isCompleted =
              currentStageIndex > idx || (isDelivered && idx === currentStageIndex);
            const isCurrent = !isDelivered && idx === currentStageIndex;
            const logTimestamp = logsByStatus.get(stage);

            return (
              <div key={stage} className="relative flex flex-col items-center text-center px-1">
                {/* Connector line */}
                {idx < TRIP_STATUS_ORDER.length - 1 && (
                  <div
                    className={`absolute top-4 left-1/2 w-full h-1 z-0 ${
                      currentStageIndex > idx ? 'bg-[#16A34A]' : 'bg-slate-200'
                    }`}
                  />
                )}

                {/* Step Circle */}
                <div
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-extrabold transition-colors ${
                    isCompleted
                      ? 'bg-[#16A34A] border-[#16A34A] text-white'
                      : isCurrent
                      ? 'bg-[#F97316] border-[#F97316] text-white ring-4 ring-orange-100'
                      : 'bg-white border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>

                {/* Stage Label */}
                <p
                  className={`mt-2 text-xs font-extrabold ${
                    isCompleted
                      ? 'text-[#16A34A]'
                      : isCurrent
                      ? 'text-[#F97316]'
                      : 'text-slate-400'
                  }`}
                >
                  {stage}
                </p>

                {/* Timestamp from statusLogs */}
                <p className="mt-0.5 text-[11px] font-semibold text-slate-500 min-h-[16px]">
                  {logTimestamp ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {formatLogTimestamp(logTimestamp)}
                    </span>
                  ) : isCompleted ? (
                    'Completed'
                  ) : (
                    'Pending'
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {errorMessage && (
        <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
