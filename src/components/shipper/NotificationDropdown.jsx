import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';

export default function NotificationDropdown({
  notifications = [],
  onMarkAllRead,
  onViewAll,
  onSelectNotification,
}) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
      role="region"
      aria-label="Recent notifications"
    >
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-[#1E293B] text-white">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#F97316]" />
          <span className="text-sm font-extrabold">Notifications</span>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F97316] text-white">
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && onMarkAllRead && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 hover:text-white cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
        {notifications.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-500">
            No notifications yet.
          </p>
        ) : (
          notifications.slice(0, 5).map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onSelectNotification && onSelectNotification(n)}
              className={`w-full text-left p-3.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                !n.read ? 'bg-orange-50/40' : ''
              }`}
            >
              <p className="text-xs font-extrabold text-[#1E293B] truncate">
                {n.title}
              </p>
              <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                {n.description}
              </p>
            </button>
          ))
        )}
      </div>

      {onViewAll && (
        <div className="p-2.5 border-t border-slate-200 bg-[#F8FAFC] text-center">
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-bold text-[#F97316] hover:text-[#EA580C] cursor-pointer"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}
