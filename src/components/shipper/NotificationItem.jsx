import React from 'react';
import { Bell, Check } from 'lucide-react';

export default function NotificationItem({ notification, onMarkRead, onNavigate }) {
  const isUnread = !notification.read;

  return (
    <div
      className={`p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
        isUnread
          ? 'bg-orange-50/40 border-[#F97316]/30'
          : 'bg-white border-slate-200'
      }`}
    >
      <button
        type="button"
        onClick={() => {
          if (isUnread && onMarkRead) onMarkRead(notification.id);
          if (notification.targetNav && onNavigate) {
            onNavigate(notification.targetNav);
          }
        }}
        className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
      >
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
            isUnread
              ? 'bg-[#F97316]/15 text-[#F97316]'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Bell className="w-4 h-4" />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-extrabold text-[#1E293B]">
              {notification.title}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
              {notification.category}
            </span>
            {isUnread && (
              <span className="w-2 h-2 rounded-full bg-[#F97316]" aria-label="Unread" />
            )}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {notification.description}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 font-medium">
            {notification.reference && (
              <span className="text-[#1E293B] font-bold">
                Ref: {notification.reference}
              </span>
            )}
            {notification.timestamp && <span>• {notification.timestamp}</span>}
          </div>
        </div>
      </button>

      {isUnread && onMarkRead && (
        <button
          type="button"
          onClick={() => onMarkRead(notification.id)}
          className="p-1.5 rounded-lg border border-slate-200 hover:border-[#F97316] text-slate-500 hover:text-[#F97316] transition-colors cursor-pointer shrink-0"
          title="Mark as read"
          aria-label="Mark notification as read"
        >
          <Check className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
