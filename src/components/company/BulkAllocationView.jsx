import React, { useMemo, useState } from 'react';
import {
  Layers,
  Truck,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Send,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';

export default function BulkAllocationView({
  currentUser,
  initialBookings = [],
  initialTrucks = [],
  initialDrivers = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';

  const [bookings, setBookings] = useState(() =>
    initialBookings.filter((b) => !b.companyId || b.companyId === companyId)
  );
  const [trucks] = useState(() =>
    initialTrucks.filter((t) => !t.companyId || t.companyId === companyId)
  );
  const [drivers] = useState(() =>
    initialDrivers.filter((d) => !d.companyId || d.companyId === companyId)
  );

  const eligibleBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'Pending' || b.status === 'Confirmed'
      ),
    [bookings]
  );

  const availableTrucks = useMemo(
    () => trucks.filter((t) => t.status === 'Available'),
    [trucks]
  );

  const availableDrivers = useMemo(
    () => drivers.filter((d) => d.status === 'Available'),
    [drivers]
  );

  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedBookings = useMemo(
    () => eligibleBookings.filter((b) => selectedIds.includes(b.id)),
    [eligibleBookings, selectedIds]
  );

  const totalWeightTons = useMemo(
    () =>
      selectedBookings.reduce(
        (sum, b) => sum + (Number(b.weightTons) || 0),
        0
      ),
    [selectedBookings]
  );

  const selectedTruck = availableTrucks.find((t) => t.id === selectedTruckId);
  const selectedDriver = availableDrivers.find((d) => d.id === selectedDriverId);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    if (error) setError('');
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === eligibleBookings.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(eligibleBookings.map((b) => b.id));
    }
  };

  const handleOpenConfirm = () => {
    if (selectedBookings.length === 0) {
      setError('Select at least one eligible booking.');
      return;
    }
    if (!selectedTruck) {
      setError('Select an available truck.');
      return;
    }
    if (!selectedDriver) {
      setError('Select an available driver.');
      return;
    }
    const truckCap = Number(selectedTruck.capacityTons) || 0;
    if (truckCap > 0 && totalWeightTons > truckCap) {
      setError(
        `Total cargo weight (${totalWeightTons}T) exceeds truck capacity (${truckCap}T).`
      );
      return;
    }
    setError('');
    setConfirmOpen(true);
  };

  const handleConfirmAllocation = () => {
    const entry = {
      id: `ALLOC-${Date.now().toString().slice(-4)}`,
      bookingIds: selectedBookings.map((b) => b.id),
      truck: selectedTruck.regNumber,
      driver: selectedDriver.fullName,
      date: new Date().toLocaleDateString('en-IN'),
      status: 'Completed',
    };
    setBookings((prev) =>
      prev.map((b) =>
        selectedIds.includes(b.id)
          ? {
              ...b,
              status: 'Assigned',
              assignedTruck: selectedTruck.regNumber,
              assignedDriver: selectedDriver.fullName,
            }
          : b
      )
    );
    setHistory((prev) => [entry, ...prev]);
    setSelectedIds([]);
    setSelectedTruckId('');
    setSelectedDriverId('');
    setConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
          Bulk Booking Allocation
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Select eligible pending bookings and assign them to available trucks and drivers.
        </p>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <CompanyKpiCard
          title="Eligible"
          value={eligibleBookings.length}
          icon={Layers}
        />
        <CompanyKpiCard
          title="Selected"
          value={selectedBookings.length}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
        <CompanyKpiCard
          title="Avail. Trucks"
          value={availableTrucks.length}
          icon={Truck}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Avail. Drivers"
          value={availableDrivers.length}
          icon={Users}
          accentClass="bg-sky-50 text-sky-700"
        />
        <CompanyKpiCard
          title="Allocated"
          value={history.length}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Failed"
          value={0}
          icon={XCircle}
          accentClass="bg-slate-100 text-slate-500"
        />
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Eligible Bookings */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              Eligible Unallocated Bookings
            </h3>
            {eligibleBookings.length > 0 && (
              <button
                type="button"
                onClick={toggleSelectAll}
                className="text-xs font-bold text-[#F97316] hover:text-[#EA580C] cursor-pointer"
              >
                {selectedIds.length === eligibleBookings.length
                  ? 'Deselect All'
                  : 'Select All'}
              </button>
            )}
          </div>

          {eligibleBookings.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No eligible pending or confirmed bookings available for allocation.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {eligibleBookings.map((b) => {
                const checked = selectedIds.includes(b.id);
                return (
                  <label
                    key={b.id}
                    className={`flex items-center justify-between gap-3 px-5 py-3.5 cursor-pointer transition-colors ${
                      checked ? 'bg-orange-50/40' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(b.id)}
                        className="w-4 h-4 accent-[#F97316] rounded"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#1E293B]">
                          {b.id} • {b.pickupLocation} → {b.deliveryLocation}
                        </p>
                        <p className="text-xs text-slate-500">
                          {b.cargo} • {b.weight || `${b.weightTons || 0}T`}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-600 shrink-0">
                      {b.status}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </section>

        {/* Assignment Controls & Preview */}
        <aside className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Allocation Preview
          </h3>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              Select Available Truck
            </label>
            <select
              value={selectedTruckId}
              onChange={(e) => setSelectedTruckId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white"
            >
              <option value="">-- Choose Truck --</option>
              {availableTrucks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.regNumber} ({t.capacityTons || '?'}T • {t.bodyType})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">
              Select Available Driver
            </label>
            <select
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white"
            >
              <option value="">-- Choose Driver --</option>
              {availableDrivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName} ({d.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Bookings:</span>
              <span className="font-bold text-[#1E293B]">
                {selectedBookings.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Cargo Weight:</span>
              <span className="font-bold text-[#1E293B]">
                {totalWeightTons} Tons
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenConfirm}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Allocate Selected</span>
          </button>
        </aside>
      </div>

      {/* Allocation History */}
      {history.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Allocation History
          </h3>
          <div className="divide-y divide-slate-100 text-xs">
            {history.map((h) => (
              <div
                key={h.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-bold text-[#1E293B]">
                  {h.id} • {h.bookingIds.join(', ')} → {h.truck} ({h.driver})
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {h.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Confirm Bulk Allocation
            </h3>
            <p className="text-xs text-slate-600">
              Assign {selectedBookings.length} booking(s) to{' '}
              <strong>{selectedTruck?.regNumber}</strong> with driver{' '}
              <strong>{selectedDriver?.fullName}</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAllocation}
                className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
