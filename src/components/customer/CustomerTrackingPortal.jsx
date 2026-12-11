import React, { useMemo, useState } from 'react';
import {
  Search,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  Package,
  WifiOff,
  LifeBuoy,
  Send,
  AlertCircle,
} from 'lucide-react';

export default function CustomerTrackingPortal({
  shipments: externalShipments = [],
}) {
  const [trackingInput, setTrackingInput] = useState('');
  const [searchError, setSearchError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedShipment, setSelectedShipment] = useState(null);

  const [supportSubject, setSupportSubject] = useState('');
  const [supportDesc, setSupportDesc] = useState('');
  const [supportSuccess, setSupportSuccess] = useState(false);

  const filteredShipments = useMemo(() => {
    const q = trackingInput.trim().toLowerCase();
    return externalShipments.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.id} ${s.origin || s.pickupLocation || ''} ${s.destination || s.deliveryLocation || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [externalShipments, trackingInput, statusFilter]);

  const handleTrackSearch = (e) => {
    e.preventDefault();
    const clean = trackingInput.trim();
    if (!clean) {
      setSearchError('Enter a valid tracking reference ID.');
      return;
    }
    setSearchError('');
    const match = externalShipments.find(
      (s) => s.id.toLowerCase() === clean.toLowerCase()
    );
    if (match) {
      setSelectedShipment(match);
    } else {
      setSearchError(`No authorized shipment found for "${clean}".`);
    }
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportSubject.trim() || !supportDesc.trim()) return;
    setSupportSuccess(true);
    setSupportSubject('');
    setSupportDesc('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      {/* Topbar */}
      <header className="bg-[#1E293B] text-white px-4 sm:px-6 lg:px-8 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                LorrySetu Customer Tracking Portal
              </h1>
              <p className="text-xs text-slate-300">
                Track authorized shipments and delivery milestones
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800 border border-slate-700 text-amber-300">
            <WifiOff className="w-3.5 h-3.5" />
            Live GPS Unavailable
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Tracking Search */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
          <h2 className="text-base font-extrabold text-[#1E293B]">
            Track Your Shipment
          </h2>
          <form
            onSubmit={handleTrackSearch}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={trackingInput}
                onChange={(e) => {
                  setTrackingInput(e.target.value);
                  if (searchError) setSearchError('');
                }}
                placeholder="Enter Tracking ID (e.g., SHP-9012)..."
                aria-label="Tracking ID"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold cursor-pointer shrink-0"
            >
              Track Shipment
            </button>
          </form>
          {searchError && (
            <p
              role="alert"
              className="flex items-center gap-1.5 text-xs font-bold text-rose-600"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{searchError}</span>
            </p>
          )}
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <p className="text-xs font-bold uppercase text-slate-500">Total</p>
            <p className="mt-1.5 text-2xl font-extrabold text-[#1E293B]">
              {externalShipments.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <p className="text-xs font-bold uppercase text-slate-500">In Transit</p>
            <p className="mt-1.5 text-2xl font-extrabold text-[#F97316]">
              {externalShipments.filter((s) => s.status === 'In Transit').length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <p className="text-xs font-bold uppercase text-slate-500">Delivered</p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-600">
              {externalShipments.filter((s) => s.status === 'Delivered').length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <p className="text-xs font-bold uppercase text-slate-500">Pending</p>
            <p className="mt-1.5 text-2xl font-extrabold text-amber-600">
              {externalShipments.filter((s) => s.status === 'Pending').length}
            </p>
          </div>
        </section>

        {/* Shipment List & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#1E293B]">
                Authorized Shipments
              </h3>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter shipments"
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="Booking Confirmed">Booking Confirmed</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>

            {filteredShipments.length === 0 ? (
              <div className="py-10 text-center">
                <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-extrabold text-[#1E293B]">
                  No shipments found
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Enter an authorized tracking ID above to view shipment status.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredShipments.map((s) => (
                  <div
                    key={s.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#1E293B]">
                        {s.id} • {s.origin || s.pickupLocation} →{' '}
                        {s.destination || s.deliveryLocation}
                      </p>
                      <p className="text-xs text-slate-500">
                        Status: {s.status} • ETA: {s.eta || 'ETA unavailable'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedShipment(s)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
                    >
                      View Tracking
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Selected Shipment Details + Support */}
          <aside className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <h3 className="text-base font-extrabold text-[#1E293B]">
                Tracking Details
              </h3>
              {!selectedShipment ? (
                <p className="text-xs text-slate-500">
                  Select a shipment to view route, ETA, and delivery status.
                </p>
              ) : (
                <div className="space-y-2 text-xs">
                  <p className="font-extrabold text-sm text-[#1E293B]">
                    {selectedShipment.id}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                    <span>
                      {selectedShipment.origin || selectedShipment.pickupLocation}{' '}
                      →{' '}
                      {selectedShipment.destination ||
                        selectedShipment.deliveryLocation}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>ETA: {selectedShipment.eta || 'ETA unavailable'}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-emerald-700 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Status: {selectedShipment.status}</span>
                  </p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-[#F97316]" />
                <h3 className="text-sm font-extrabold text-[#1E293B]">
                  Delivery Support
                </h3>
              </div>
              {supportSuccess && (
                <p className="text-xs font-bold text-emerald-700">
                  Support request recorded locally.
                </p>
              )}
              <form onSubmit={handleSupportSubmit} className="space-y-2.5 text-xs">
                <input
                  type="text"
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  placeholder="Issue subject..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
                <textarea
                  rows={2}
                  value={supportDesc}
                  onChange={(e) => setSupportDesc(e.target.value)}
                  placeholder="Describe your tracking or delivery issue..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#F97316] text-white font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Request</span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
