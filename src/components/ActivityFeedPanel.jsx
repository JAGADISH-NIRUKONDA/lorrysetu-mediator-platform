import React, { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Handshake,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { useMediator } from '../context/MediatorContext';

function formatActivityTime(isoTimestamp) {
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

const EVENT_BADGES = {
  MATCH: {
    label: 'Match',
    cls: 'bg-green-100 text-[#16A34A] border border-green-200',
    icon: Handshake,
  },
  STATUS_UPDATE: {
    label: 'Status Update',
    cls: 'bg-orange-100 text-[#F97316] border border-orange-200',
    icon: RefreshCw,
  },
};

export default function ActivityFeedPanel({ defaultOpen = true }) {
  const { activityLog } = useMediator();
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const entries = Array.isArray(activityLog) ? activityLog : [];

  return (
    <section
      className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
      aria-label="Recent Mediator Activity"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full px-5 py-3.5 bg-[#F8FAFC] hover:bg-slate-100/80 border-b border-slate-200 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <Activity className="w-4 h-4 text-[#F97316]" />
          <h2 className="text-sm sm:text-base font-extrabold text-[#1E293B]">
            Recent Mediator Activity
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-slate-200 text-[#1E293B]">
            {entries.length}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
          <span>{isOpen ? 'Collapse' : 'Expand'}</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </span>
      </button>

      {isOpen && (
        <div>
          {entries.length === 0 ? (
            <div className="p-5 text-center text-xs sm:text-sm font-semibold text-slate-500">
              No recent mediator actions recorded yet. Match a Requested load or update a trip status to log events here.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 max-h-72 overflow-y-auto">
              {entries.map((entry) => {
                const badge = EVENT_BADGES[entry.type] || {
                  label: entry.type || 'Event',
                  cls: 'bg-slate-100 text-[#1E293B] border border-slate-200',
                  icon: Activity,
                };
                const BadgeIcon = badge.icon;

                return (
                  <li
                    key={entry.id}
                    className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${badge.cls}`}
                      >
                        <BadgeIcon className="w-3 h-3" />
                        <span>{badge.label}</span>
                      </span>
                      <span className="font-semibold text-[#1E293B] truncate">
                        {entry.message}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 shrink-0">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{formatActivityTime(entry.timestamp)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
