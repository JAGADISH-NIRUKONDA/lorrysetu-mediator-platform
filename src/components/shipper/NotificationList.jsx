import React from 'react';
import { BellOff } from 'lucide-react';
import NotificationItem from './NotificationItem';

export default function NotificationList({
  notifications = [],
  onMarkRead,
  onNavigate,
}) {
  if (notifications.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
          <BellOff className="w-6 h-6" />
        </div>
        <h3 className="text-base font-extrabold text-[#1E293B]">
          No notifications to show
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Updates on your loads, bookings, shipments, and payments will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((n) => (
        <NotificationItem
          key={n.id}
          notification={n}
          onMarkRead={onMarkRead}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
}
