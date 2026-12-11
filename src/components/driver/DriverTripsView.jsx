import React, { useMemo, useState } from 'react';
import {
  Navigation,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Search,
  Package,
  Clock,
} from 'lucide-react';
import { formatINR, formatIndianNumber } from '../../utils/finance';

const TRIP_FLOW = ['Assigned', 'Picked Up', 'In Transit', 'Delivered'];

const ACTION_LABELS = {
  Assigned: 'Mark Picked Up',
  'Picked Up': 'Start Transit',
  'In Transit': 'Mark Delivered',
};

const STATUS_BADGE_CLS = {
  Assigned: 'bg-slate-100 text-slate-700 border-slate-200',
  'Picked Up': 'bg-sky-50 text-sky-700 border-sky-200',
  'In Transit': 'bg-orange-50 text-[#F97316] border-orange-200',
  Delivered: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
};

const DEFAULT_TRIPS = [
  {
    id: 'TRP-8401',
    lrNumber: 'LR-AP16-9042',
    origin: 'Vijayawada',
    destination: 'Chennai',
    cargo: '22T Steel Coils',
    distanceKm: 452,
    completedKm: 310,
    payoutINR: 18500,
    status: 'In Transit',
    nextCheckpoint: 'Nellore Toll Plaza (ETA 2h 15m)',
    scheduledDate: 'Today, 06:30 AM',
  },
  {
    id: 'TRP-8405',
    lrNumber: 'LR-TS09-3118',
    origin: 'Guntur',
    destination: 'Hyderabad',
    cargo: '18T Chilli & Agri Bags',
    distanceKm: 285,
    completedKm: 0,
    payoutINR: 12400,
    status: 'Assigned',
    nextCheckpoint: 'Guntur Mirchi Yard Gate 2',
    scheduledDate: 'Tomorrow, 07:00 AM',
  },
  {
    id: 'TRP-8392',
    lrNumber: 'LR-KA01-7720',
    origin: 'Hyderabad',
    destination: 'Bengaluru',
    cargo: '24T Pharma & FMCG',
    distanceKm: 575,
    completedKm: 575,
    payoutINR: 24200,
    status: 'Delivered',
    nextCheckpoint: 'POD Verified at Peenya Hub',
    scheduledDate: '2 days ago',
  },
];

function getNextStatus(status) {
  const idx = TRIP_FLOW.indexOf(status);
  if (idx === -1 || idx >= TRIP_FLOW.length - 1) return null;
  return TRIP_FLOW[idx + 1];
}

export default function DriverTripsView({ trips: externalTrips, onAdvanceTrip }) {
  const [localTrips, setLocalTrips] = useState(DEFAULT_TRIPS);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const trips = externalTrips || localTrips;

  const handleAdvance = (tripId) => {
    if (onAdvanceTrip) {
      onAdvanceTrip(tripId);
      return;
    }

    setLocalTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const next = getNextStatus(t.status);
        if (!next) return t;
        return {
          ...t,
          status: next,
          completedKm:
            next === 'Delivered'
              ? t.distanceKm
              : next === 'In Transit'
              ? Math.max(t.completedKm, Math.round(t.distanceKm * 0.5))
              : Math.max(t.completedKm, 25),
          nextCheckpoint:
            next === 'Delivered'
              ? `POD Verified at ${t.destination}`
              : next === 'In Transit'
              ? `Highway Corridor to ${t.destination}`
              : `Loading Complete at ${t.origin}`,
        };
      })
    );
  };

  const counts = useMemo(
    () => ({
      all: trips.length,
      active: trips.filter((t) => t.status !== 'Delivered').length,
      completed: trips.filter((t) => t.status === 'Delivered').length,
    }),
    [trips]
  );

  const visibleTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trips.filter((t) => {
      if (filter === 'active' && t.status === 'Delivered') return false;
      if (filter === 'completed' && t.status !== 'Delivered') return false;
      if (!q) return true;
      return (
        t.lrNumber.toLowerCase().includes(q) ||
        t.origin.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q) ||
        t.cargo.toLowerCase().includes(q)
      );
    });
  }, [trips, filter, query]);

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Trip status filter">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'active', label: `Active (${counts.active})` },
            { id: 'completed', label: `Completed (${counts.completed})` },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E293B] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search LR, route, or cargo..."
            aria-label="Search driver trips"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
          />
        </div>
      </section>

      {/* Trips List */}
      {visibleTrips.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
          <Navigation className="w-9 h-9 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-600">No trips match your current filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleTrips.map((trip) => {
            const nextAction = ACTION_LABELS[trip.status];
            const pct =
              trip.status === 'Delivered'
                ? 100
                : trip.distanceKm > 0
                ? Math.min(100, Math.round((trip.completedKm / trip.distanceKm) * 100))
                : 0;

            return (
              <article
                key={trip.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${
                          STATUS_BADGE_CLS[trip.status] || STATUS_BADGE_CLS.Assigned
                        }`}
                      >
                        {trip.status === 'Delivered' && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {trip.status}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {trip.lrNumber}
                      </span>
                      <span className="text-xs font-medium text-slate-400 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {trip.scheduledDate}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
                      <span>{trip.origin}</span>
                      <ArrowRight className="w-4 h-4 text-[#F97316]" />
                      <span>{trip.destination}</span>
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Package className="w-3.5 h-3.5 text-slate-400" />
                        {trip.cargo}
                      </span>
                      <span>•</span>
                      <span>{formatIndianNumber(trip.distanceKm)} km</span>
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] font-bold uppercase text-slate-400">Trip Payout</p>
                      <p className="text-lg font-extrabold text-[#1E293B]">
                        {formatINR(trip.payoutINR)}
                      </p>
                    </div>

                    {nextAction ? (
                      <button
                        type="button"
                        onClick={() => handleAdvance(trip.id)}
                        className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-extrabold transition-colors cursor-pointer"
                      >
                        {nextAction}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#16A34A] text-xs font-extrabold border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        POD Verified
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                      {trip.nextCheckpoint}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#16A34A] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
