import React, { useMemo, useState } from 'react';
import { History } from 'lucide-react';
import BookingFilters from './BookingFilters';
import BookingHistoryList from './BookingHistoryList';
import BookingDetailsModal from './BookingDetailsModal';

function buildDemoBookings(userId) {
  return [
    {
      id: 'BK-3011',
      shipperId: userId,
      loadId: 'LD-4790',
      pickupLocation: 'Guntur, AP',
      deliveryLocation: 'Chennai, TN',
      material: 'Chilli & Spice Cartons (21 Tons)',
      vehicleNumber: 'AP 16 TZ 4491',
      lorryModel: 'Tata Signa 3518',
      ownerName: 'Sri Lakshmi Transports',
      bookingDate: '2026-12-07',
      pickupDate: '2026-12-09',
      expectedDeliveryDate: '2026-12-10',
      freightAmount: 36500,
      status: 'In Transit',
      paymentStatus: 'Partial',
      paymentRef: 'PAY-8812',
      trip: {
        tripId: 'TRP-9012',
        vehicleNumber: 'AP 16 TZ 4491',
        pickupLocation: 'Guntur, AP',
        deliveryLocation: 'Chennai, TN',
        pickupDate: '2026-12-09',
        expectedDeliveryDate: '2026-12-10',
        currentStatus: 'In Transit',
        milestones: [
          { status: 'Booking Confirmed', timestamp: 'Dec 07, 06:15 PM' },
          { status: 'Vehicle Assigned', timestamp: 'Dec 08, 09:00 AM' },
          { status: 'In Transit', timestamp: 'Dec 09, 10:15 AM' },
        ],
      },
    },
    {
      id: 'BK-2984',
      shipperId: userId,
      loadId: 'LD-4712',
      pickupLocation: 'Visakhapatnam, AP',
      deliveryLocation: 'Bengaluru, KA',
      material: 'Steel Coils (28 Tons)',
      vehicleNumber: 'AP 31 TH 8820',
      lorryModel: 'BharatBenz 3523R',
      ownerName: 'Coastal Freight Carriers',
      bookingDate: '2026-12-01',
      pickupDate: '2026-12-02',
      expectedDeliveryDate: '2026-12-04',
      freightAmount: 54000,
      status: 'Completed',
      paymentStatus: 'Paid',
      paymentRef: 'PAY-8740',
      trip: {
        tripId: 'TRP-8940',
        vehicleNumber: 'AP 31 TH 8820',
        pickupLocation: 'Visakhapatnam, AP',
        deliveryLocation: 'Bengaluru, KA',
        pickupDate: '2026-12-02',
        expectedDeliveryDate: '2026-12-04',
        currentStatus: 'Goods Delivered',
        milestones: [
          { status: 'Booking Confirmed', timestamp: 'Dec 01, 11:00 AM' },
          { status: 'In Transit', timestamp: 'Dec 02, 10:00 AM' },
          { status: 'Goods Delivered', timestamp: 'Dec 04, 04:20 PM' },
        ],
      },
    },
  ];
}

export default function BookingHistoryView({
  currentUser,
  bookings: externalBookings,
}) {
  const userId = currentUser?.id || 'USR-BUYER-1';
  const isUsingDemo = !externalBookings || externalBookings.length === 0;
  const sourceBookings = isUsingDemo
    ? buildDemoBookings(userId)
    : externalBookings;

  const shipperBookings = useMemo(
    () => sourceBookings.filter((b) => !b.shipperId || b.shipperId === userId),
    [sourceBookings, userId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    paymentFilter !== 'All' ||
    Boolean(fromDate) ||
    Boolean(toDate);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = shipperBookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (paymentFilter !== 'All' && b.paymentStatus !== paymentFilter)
        return false;
      if (fromDate && b.bookingDate < fromDate) return false;
      if (toDate && b.bookingDate > toDate) return false;
      if (q) {
        const hay = `${b.id} ${b.loadId} ${b.vehicleNumber || ''} ${b.pickupLocation} ${b.deliveryLocation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.bookingDate || 0) - new Date(b.bookingDate || 0);
      }
      return new Date(b.bookingDate || 0) - new Date(a.bookingDate || 0);
    });
  }, [
    shipperBookings,
    searchQuery,
    statusFilter,
    paymentFilter,
    fromDate,
    toDate,
    sortBy,
  ]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPaymentFilter('All');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Booking History & Trip Details
          </h2>
          {isUsingDemo && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
              Demo Data
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Review past and active bookings, freight settlements, and trip milestones.
        </p>
      </div>

      <BookingFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        paymentFilter={paymentFilter}
        onPaymentChange={setPaymentFilter}
        fromDate={fromDate}
        onFromDateChange={setFromDate}
        toDate={toDate}
        onToDateChange={setToDate}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E293B]">
            No matching bookings found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            {hasActiveFilters
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'Your confirmed bookings and trip records will appear here.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <BookingHistoryList
          bookings={filteredBookings}
          onSelectBooking={(b) => setSelectedBooking(b)}
        />
      )}

      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
    </div>
  );
}
