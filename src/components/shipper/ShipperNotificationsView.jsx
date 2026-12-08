import React, { useMemo, useState } from 'react';
import { CheckCheck } from 'lucide-react';
import NotificationFilters from './NotificationFilters';
import NotificationList from './NotificationList';

export default function ShipperNotificationsView({
  notifications: externalNotifications = [],
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}) {
  const [localNotifications, setLocalNotifications] = useState(
    externalNotifications
  );
  const notifications =
    externalNotifications.length > 0
      ? externalNotifications
      : localNotifications;

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [readFilter, setReadFilter] = useState('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== 'All' ||
    readFilter !== 'all';

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((n) => {
      if (categoryFilter !== 'All' && n.category !== categoryFilter)
        return false;
      if (readFilter === 'unread' && n.read) return false;
      if (readFilter === 'read' && !n.read) return false;
      if (q) {
        const hay = `${n.title} ${n.description} ${n.reference || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notifications, searchQuery, categoryFilter, readFilter]);

  const handleMarkRead = (id) => {
    if (onMarkRead) {
      onMarkRead(id);
    } else {
      setLocalNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    }
  };

  const handleMarkAllRead = () => {
    if (onMarkAllRead) {
      onMarkAllRead();
    } else {
      setLocalNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setReadFilter('all');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F97316] text-white">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Stay updated on bookings, shipment milestones, and payments.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      <NotificationFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        readFilter={readFilter}
        onReadFilterChange={setReadFilter}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <NotificationList
        notifications={filtered}
        onMarkRead={handleMarkRead}
        onNavigate={onNavigate}
      />
    </div>
  );
}
