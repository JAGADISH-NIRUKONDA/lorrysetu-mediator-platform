import React, { useMemo, useState } from 'react';
import { Truck } from 'lucide-react';
import ShipmentTrackingFilters from './ShipmentTrackingFilters';
import ShipmentList from './ShipmentList';
import ShipmentDetailsModal from './ShipmentDetailsModal';

function buildDemoShipments(userId) {
  return [
    {
      id: 'SHP-9012',
      shipperId: userId,
      goodsDescription: 'Chilli & Spice Cartons',
      pickupLocation: 'Guntur, AP',
      deliveryLocation: 'Chennai, TN',
      vehicleNumber: 'AP 16 TZ 4491',
      lorryType: 'Tata Signa 3518',
      driverName: 'Srinivas Rao',
      pickupDate: '2026-12-09',
      expectedDeliveryDate: '2026-12-10',
      weight: '21 Tons',
      freightAmount: 36500,
      status: 'In Transit',
      lastUpdated: 'Today, 10:15 AM',
      milestoneHistory: [
        { status: 'Booking Confirmed', timestamp: 'Dec 08, 04:00 PM' },
        { status: 'Vehicle Assigned', timestamp: 'Dec 08, 06:30 PM' },
        { status: 'Vehicle Reached Pickup', timestamp: 'Dec 09, 07:00 AM' },
        { status: 'Goods Loaded', timestamp: 'Dec 09, 09:30 AM' },
        { status: 'In Transit', timestamp: 'Dec 09, 10:15 AM', note: 'Crossed Ongole toll plaza' },
      ],
    },
    {
      id: 'SHP-8940',
      shipperId: userId,
      goodsDescription: 'Steel Coils',
      pickupLocation: 'Visakhapatnam, AP',
      deliveryLocation: 'Bengaluru, KA',
      vehicleNumber: 'AP 31 TH 8820',
      lorryType: 'BharatBenz 3523R',
      driverName: 'Venkatesh K.',
      pickupDate: '2026-12-02',
      expectedDeliveryDate: '2026-12-04',
      weight: '28 Tons',
      freightAmount: 54000,
      status: 'Goods Delivered',
      lastUpdated: 'Dec 04, 04:20 PM',
      milestoneHistory: [
        { status: 'Booking Confirmed', timestamp: 'Dec 01, 11:00 AM' },
        { status: 'Vehicle Assigned', timestamp: 'Dec 01, 03:00 PM' },
        { status: 'Vehicle Reached Pickup', timestamp: 'Dec 02, 07:15 AM' },
        { status: 'Goods Loaded', timestamp: 'Dec 02, 09:45 AM' },
        { status: 'In Transit', timestamp: 'Dec 02, 10:00 AM' },
        { status: 'Reached Destination', timestamp: 'Dec 04, 02:30 PM' },
        { status: 'Goods Delivered', timestamp: 'Dec 04, 04:20 PM', note: 'POD signed by receiver' },
      ],
    },
  ];
}

export default function ShipmentTrackingView({
  currentUser,
  shipments: externalShipments,
  onContactSupport,
}) {
  const userId = currentUser?.id || 'USR-BUYER-1';
  const isUsingDemo = !externalShipments || externalShipments.length === 0;
  const sourceShipments = isUsingDemo
    ? buildDemoShipments(userId)
    : externalShipments;

  const shipperShipments = useMemo(
    () => sourceShipments.filter((s) => !s.shipperId || s.shipperId === userId),
    [sourceShipments, userId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [pickupDateFilter, setPickupDateFilter] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(null);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    Boolean(pickupDateFilter);

  const filteredShipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shipperShipments.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (pickupDateFilter && s.pickupDate !== pickupDateFilter) return false;
      if (q) {
        const hay = `${s.id} ${s.pickupLocation} ${s.deliveryLocation} ${s.goodsDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [shipperShipments, searchQuery, statusFilter, pickupDateFilter]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPickupDateFilter('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Shipment Tracking
            </h2>
            {isUsingDemo && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                Demo Data
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Monitor confirmed bookings, assigned vehicles, and verified delivery milestones.
          </p>
        </div>
      </div>

      <ShipmentTrackingFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        pickupDateFilter={pickupDateFilter}
        onPickupDateChange={setPickupDateFilter}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {filteredShipments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <Truck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E293B]">
            No matching shipments found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            {hasActiveFilters
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'Confirmed shipments will appear here once a lorry is assigned.'}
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
        <ShipmentList
          shipments={filteredShipments}
          onSelectShipment={(s) => setSelectedShipment(s)}
        />
      )}

      <ShipmentDetailsModal
        shipment={selectedShipment}
        onClose={() => setSelectedShipment(null)}
        onContactSupport={onContactSupport}
      />
    </div>
  );
}
