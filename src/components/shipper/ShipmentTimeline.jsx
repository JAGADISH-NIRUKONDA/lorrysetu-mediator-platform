import React from 'react';
import { CheckCircle2, Clock, Circle } from 'lucide-react';
import { SHIPMENT_MILESTONES } from './ShipmentTrackingFilters';

export default function ShipmentTimeline({ currentStatus, milestoneHistory = [] }) {
  const currentIdx = Math.max(0, SHIPMENT_MILESTONES.indexOf(currentStatus));
  const historyMap = new Map(
    milestoneHistory.map((item) => [item.status, item])
  );

  return (
    <ol className="space-y-3" aria-label="Shipment milestone timeline">
      {SHIPMENT_MILESTONES.map((milestone, idx) => {
        const isCompleted = idx < currentIdx || currentStatus === 'Goods Delivered';
        const isCurrent = idx === currentIdx && currentStatus !== 'Goods Delivered';
        const record = historyMap.get(milestone);

        return (
          <li key={milestone} className="flex items-start gap-3">
            <div className="flex flex-col items-center mt-0.5">
              {isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 transition-colors" />
              ) : isCurrent ? (
                <Clock className="w-5 h-5 text-[#F97316] shrink-0 animate-pulse" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300 shrink-0" />
              )}
            </div>

            <div className="flex-1 min-w-0 pb-2 border-b border-slate-100 last:border-b-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-sm font-bold ${
                    isCompleted
                      ? 'text-[#1E293B]'
                      : isCurrent
                      ? 'text-[#F97316]'
                      : 'text-slate-400'
                  }`}
                >
                  {milestone}
                </span>
                {record?.timestamp ? (
                  <span className="text-xs font-medium text-slate-500">
                    {record.timestamp}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400">
                    {isCompleted || isCurrent ? 'Timestamp unavailable' : 'Pending'}
                  </span>
                )}
              </div>
              {record?.note && (
                <p className="text-xs text-slate-500 mt-0.5">{record.note}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
