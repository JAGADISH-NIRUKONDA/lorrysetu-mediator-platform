import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  Search,
  Eye,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import CompanyBookingDetailsModal from './CompanyBookingDetailsModal';
import { formatINR } from '../../utils/finance';

const BOOKING_STATUSES = [
  'All',
  'Pending',
  'Confirmed',
  'Assigned',
  'Picked Up',
  'In Transit',
  'Delivered',
  'Completed',
  'Cancelled',
];

const PAGE_SIZE = 6;

export default function CompanyBookingManagementView({
  currentUser,
  initialBookings = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [bookings, setBookings] = useState(() =>
    initialBookings.map((b) => ({
      ...b,
      companyId: b.companyId || companyId,
    }))
  );

  const companyBookings = useMemo(
    () => bookings.filter((b) => !b.companyId || b.companyId === companyId),
    [bookings, companyId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyBookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (dateFilter && b.pickupDate !== dateFilter) return false;
      if (q) {
        const hay = `${b.id} ${b.customerName || ''} ${b.pickupLocation} ${b.deliveryLocation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companyBookings, searchQuery, statusFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleUpdateStatus = (bookingId, nextStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: nextStatus } : b))
    );
    setSelectedBooking((prev) =>
      prev && prev.id === bookingId ? { ...prev, status: nextStatus } : prev
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
          Booking Management
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Monitor assigned transportation bookings, vehicle dispatch, and delivery statuses.
        </p>
      </div>

      {/* 7 KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <CompanyKpiCard
          title="Total"
          value={companyBookings.length}
          icon={ClipboardList}
        />
        <CompanyKpiCard
          title="Pending"
          value={companyBookings.filter((b) => b.status === 'Pending').length}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-700"
        />
        <CompanyKpiCard
          title="Confirmed"
          value={companyBookings.filter((b) => b.status === 'Confirmed').length}
          accentClass="bg-sky-50 text-sky-700"
        />
        <CompanyKpiCard
          title="Assigned"
          value={companyBookings.filter((b) => b.status === 'Assigned').length}
          icon={Truck}
          accentClass="bg-indigo-50 text-indigo-700"
        />
        <CompanyKpiCard
          title="In Transit"
          value={
            companyBookings.filter(
              (b) => b.status === 'In Transit' || b.status === 'Picked Up'
            ).length
          }
          accentClass="bg-orange-50 text-[#F97316]"
        />
        <CompanyKpiCard
          title="Completed"
          value={
            companyBookings.filter(
              (b) => b.status === 'Completed' || b.status === 'Delivered'
            ).length
          }
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Cancelled"
          value={companyBookings.filter((b) => b.status === 'Cancelled').length}
          icon={XCircle}
          accentClass="bg-rose-50 text-rose-600"
        />
      </section>

      {/* Filters */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search booking ID, shipper, or route..."
            aria-label="Search bookings"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by booking status"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All Statuses' : s}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by pickup date"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        />
      </section>

      {/* Booking Table */}
      {paginated.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-[#1E293B]">
            No bookings found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Assigned company bookings will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Booking ID</th>
                  <th className="py-3.5 px-4">Route</th>
                  <th className="py-3.5 px-4">Truck & Driver</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {paginated.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-5 font-extrabold text-[#1E293B]">
                      {b.id}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#1E293B]">
                        {b.pickupLocation} → {b.deliveryLocation}
                      </p>
                      <p className="text-xs text-slate-500">{b.pickupDate}</p>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">
                      <p className="font-bold text-[#1E293B]">
                        {b.assignedTruck || 'Unassigned'}
                      </p>
                      <p>{b.assignedDriver || 'Driver pending'}</p>
                    </td>
                    <td className="py-4 px-4 font-bold text-[#1E293B]">
                      {formatINR(b.amount || 0)}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-[#1E293B] border border-slate-200">
                        {b.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(b)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs font-bold text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      <CompanyBookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
