import React, { useMemo, useState } from 'react';
import { PackageOpen, PlusCircle, AlertTriangle } from 'lucide-react';
import LoadFilters from './LoadFilters';
import MyLoadsTable from './MyLoadsTable';
import LoadDetailsModal from './LoadDetailsModal';

function buildDemoLoads(userId) {
  return [
    {
      id: 'LD-4821',
      shipperId: userId,
      pickupLocation: 'Vijayawada, AP',
      deliveryLocation: 'Hyderabad, TS',
      material: 'Agricultural Rice Bags',
      truckType: 'Container (Closed)',
      weight: '16 Tons',
      weightTons: 16,
      requiredCapacity: '16 Tons (10-Wheeler)',
      pickupDate: '2026-12-10',
      deliveryDate: '2026-12-11',
      budgetAmount: 28000,
      status: 'Open',
      createdAt: '2026-12-08T09:00:00Z',
      createdAtLabel: 'Today, 09:00 AM',
      instructions: 'Tarpaulin cover required.',
      statusHistory: [{ status: 'Open', timestamp: 'Today, 09:00 AM' }],
    },
    {
      id: 'LD-4790',
      shipperId: userId,
      pickupLocation: 'Guntur, AP',
      deliveryLocation: 'Chennai, TN',
      material: 'Chilli & Spice Cartons',
      truckType: 'Open Body',
      weight: '21 Tons',
      weightTons: 21,
      requiredCapacity: '21 Tons (12-Wheeler)',
      pickupDate: '2026-12-09',
      deliveryDate: '2026-12-10',
      budgetAmount: 36500,
      status: 'In Transit',
      createdAt: '2026-12-07T14:30:00Z',
      createdAtLabel: 'Yesterday',
      matchedLorry: 'AP 16 TZ 4491 • Tata Signa 3518',
      driverName: 'Srinivas Rao',
      statusHistory: [
        { status: 'Open', timestamp: 'Dec 07, 02:30 PM' },
        { status: 'Booking Confirmed', timestamp: 'Dec 07, 06:15 PM' },
        { status: 'In Transit', timestamp: 'Dec 08, 06:00 AM' },
      ],
    },
    {
      id: 'LD-4712',
      shipperId: userId,
      pickupLocation: 'Visakhapatnam, AP',
      deliveryLocation: 'Bengaluru, KA',
      material: 'Steel Coils',
      truckType: 'Trailer / Flatbed',
      weight: '28 Tons',
      weightTons: 28,
      requiredCapacity: '30+ Tons (Trailer)',
      pickupDate: '2026-12-02',
      deliveryDate: '2026-12-04',
      budgetAmount: 54000,
      status: 'Delivered',
      createdAt: '2026-12-01T10:00:00Z',
      createdAtLabel: 'Dec 01',
      matchedLorry: 'AP 31 TH 8820 • BharatBenz 3523R',
      driverName: 'Venkatesh K.',
      statusHistory: [
        { status: 'Open', timestamp: 'Dec 01, 10:00 AM' },
        { status: 'In Transit', timestamp: 'Dec 02, 08:00 AM' },
        { status: 'Delivered', timestamp: 'Dec 04, 04:20 PM' },
      ],
    },
  ];
}

export default function MyLoadsView({
  currentUser,
  loads: externalLoads,
  onPostLoad,
  onEditLoad,
  onTrackLoad,
  onDuplicateLoad,
  onCancelLoad,
}) {
  const userId = currentUser?.id || 'USR-BUYER-1';
  const [demoLoads, setDemoLoads] = useState(() => buildDemoLoads(userId));
  const isUsingDemo = !externalLoads || externalLoads.length === 0;
  const sourceLoads = isUsingDemo ? demoLoads : externalLoads;

  // Scope strictly to authenticated shipper
  const shipperLoads = useMemo(
    () => sourceLoads.filter((l) => !l.shipperId || l.shipperId === userId),
    [sourceLoads, userId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [pickupDateFilter, setPickupDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedLoad, setSelectedLoad] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    Boolean(pickupDateFilter);

  const filteredLoads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = shipperLoads.filter((load) => {
      if (statusFilter !== 'All' && load.status !== statusFilter) return false;
      if (pickupDateFilter && load.pickupDate !== pickupDateFilter) return false;
      if (q) {
        const hay = `${load.id} ${load.material} ${load.pickupLocation} ${load.deliveryLocation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === 'budget_high') {
        return (Number(b.budgetAmount) || 0) - (Number(a.budgetAmount) || 0);
      }
      if (sortBy === 'budget_low') {
        return (Number(a.budgetAmount) || 0) - (Number(b.budgetAmount) || 0);
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [shipperLoads, searchQuery, statusFilter, pickupDateFilter, sortBy]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPickupDateFilter('');
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    if (onCancelLoad) {
      onCancelLoad(cancelTarget.id);
    } else {
      setDemoLoads((prev) =>
        prev.map((l) =>
          l.id === cancelTarget.id ? { ...l, status: 'Cancelled' } : l
        )
      );
    }
    setCancelTarget(null);
  };

  const handleDuplicate = (load) => {
    if (onDuplicateLoad) {
      onDuplicateLoad(load);
      return;
    }
    const copy = {
      ...load,
      id: `LD-${Date.now().toString().slice(-4)}`,
      status: 'Draft',
      createdAt: new Date().toISOString(),
      createdAtLabel: 'Just now',
      matchedLorry: undefined,
      driverName: undefined,
      statusHistory: [{ status: 'Draft', timestamp: 'Just now' }],
    };
    setDemoLoads((prev) => [copy, ...prev]);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              My Loads
            </h2>
            {isUsingDemo && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                Demo Data
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage your posted loads, track matched lorries, and update eligible bookings.
          </p>
        </div>

        {onPostLoad && (
          <button
            type="button"
            onClick={onPostLoad}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post New Load</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <LoadFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        pickupDateFilter={pickupDateFilter}
        onPickupDateChange={setPickupDateFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Results */}
      {filteredLoads.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <PackageOpen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E293B]">
            No matching loads found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            {hasActiveFilters
              ? 'Try adjusting your search or filter criteria.'
              : 'You have not posted any loads yet.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <MyLoadsTable
          loads={filteredLoads}
          onViewDetails={(load) => setSelectedLoad(load)}
          onEdit={onEditLoad}
          onCancel={(load) => setCancelTarget(load)}
          onTrack={onTrackLoad}
          onDuplicate={handleDuplicate}
        />
      )}

      {/* Details Modal */}
      <LoadDetailsModal
        load={selectedLoad}
        onClose={() => setSelectedLoad(null)}
        onEdit={onEditLoad}
        onCancel={(load) => setCancelTarget(load)}
        onTrack={onTrackLoad}
        onDuplicate={handleDuplicate}
      />

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  Cancel Load {cancelTarget.id}?
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  This will mark the load ({cancelTarget.pickupLocation} →{' '}
                  {cancelTarget.deliveryLocation}) as Cancelled.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] hover:bg-slate-50 cursor-pointer"
              >
                Keep Load
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
