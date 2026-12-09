import React from 'react';
import {
  Navigation,
  Gauge,
  Award,
  MapPin,
  ArrowRight,
  Fuel,
  Clock,
} from 'lucide-react';
import DriverKpiCards from './DriverKpiCards';
import { INITIAL_DRIVER_TRIPS, INITIAL_FUEL_LOGS } from '../../data/mockDriverData';
import { resolveDriverKpiMetrics } from '../../utils/driverMetrics';
import { formatINR, formatIndianNumber } from '../../utils/finance';

const DEFAULT_ACTIVE_TRIP = {
  id: 'TRP-8401',
  lrNumber: 'LR-AP16-9042',
  origin: 'Vijayawada',
  destination: 'Chennai',
  cargo: '22T Steel Coils',
  distanceKm: 452,
  completedKm: 310,
  status: 'In Transit',
  nextCheckpoint: 'Nellore Toll Plaza (ETA 2h 15m)',
};

export default function DriverOverview({
  currentUser,
  dutyStatus = 'On Trip',
  trips,
  fuelLogs,
  totalTrips,
  completedTrips,
  pendingTrips,
  activeTripsCount,
  completedTripsCount,
  totalDistanceKm,
  totalEarningsINR,
  netEarningsINR,
  onTimeScore = '98%',
  activeTrip = DEFAULT_ACTIVE_TRIP,
  onNavigate,
}) {
  const kpiMetrics = resolveDriverKpiMetrics({
    trips,
    fuelLogs,
    currentUser,
    totalTrips,
    completedTrips,
    pendingTrips,
    activeTripsCount,
    completedTripsCount,
    totalEarningsINR,
    netEarningsINR,
    fallbackTrips: INITIAL_DRIVER_TRIPS,
    fallbackFuelLogs: INITIAL_FUEL_LOGS,
  });

  const resolvedDistanceKm =
    totalDistanceKm !== undefined
      ? Number(totalDistanceKm) || 0
      : kpiMetrics.totalDistanceKm;

  const displayedActiveTrip =
    Array.isArray(trips)
      ? trips.find((t) => t.status !== 'Delivered') || trips[0] || null
      : activeTrip;

  const progressPct =
    displayedActiveTrip && displayedActiveTrip.distanceKm > 0
      ? Math.min(
          100,
          Math.round(
            (displayedActiveTrip.completedKm / displayedActiveTrip.distanceKm) * 100
          )
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Driver Welcome Banner */}
      <section className="rounded-2xl bg-[#1E293B] text-white p-6 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200">
            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
            <span>Duty Status: {dutyStatus}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {currentUser?.fullName || 'Driver'}!
          </h2>
          <p className="text-sm text-slate-300 max-w-xl">
            Track your live route checkpoints, update delivery milestones, and monitor trip payouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('driver_trips')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <Navigation className="w-4 h-4" />
            <span>Manage Trips</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('driver_earnings')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <Fuel className="w-4 h-4 text-[#F97316]" />
            <span>Log Diesel Expense</span>
          </button>
        </div>
      </section>

      {/* Primary Driver KPI Cards */}
      <DriverKpiCards
        totalTrips={kpiMetrics.totalTrips}
        completedTrips={kpiMetrics.completedTrips}
        pendingTrips={kpiMetrics.pendingTrips}
        totalEarningsINR={kpiMetrics.totalEarningsINR}
        hasRealData={kpiMetrics.hasRealData}
      />

      {/* Operational Distance & Performance Summary Strip */}
      <section
        aria-label="Driver operational summary"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Gauge className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Km Driven
            </span>
          </div>
          <span className="text-sm sm:text-base font-extrabold text-[#1E293B] shrink-0">
            {formatIndianNumber(resolvedDistanceKm)} km
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
              <Fuel className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Net Earnings
            </span>
          </div>
          <span className="text-sm sm:text-base font-extrabold text-[#1E293B] shrink-0">
            Net {formatINR(kpiMetrics.netEarningsINR)}
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              On-Time Score
            </span>
          </div>
          <span className="text-sm sm:text-base font-extrabold text-[#1E293B] shrink-0">
            {onTimeScore}
          </span>
        </div>
      </section>

      {/* Active Route & Next Checkpoint */}
      {displayedActiveTrip && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-orange-100 text-[#F97316]">
                  {displayedActiveTrip.status}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {displayedActiveTrip.lrNumber}
                </span>
              </div>
              <h3 className="mt-1.5 text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
                <span>{displayedActiveTrip.origin}</span>
                <ArrowRight className="w-4 h-4 text-[#F97316]" />
                <span>{displayedActiveTrip.destination}</span>
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Cargo: {displayedActiveTrip.cargo}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('driver_trips')}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-extrabold text-[#1E293B] cursor-pointer"
            >
              Update Milestone
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                Next: {displayedActiveTrip.nextCheckpoint}
              </span>
              <span>
                {displayedActiveTrip.completedKm} / {displayedActiveTrip.distanceKm} km ({progressPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#16A34A] rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {kpiMetrics.hasRealData
                ? 'Synced with active driver trip data.'
                : 'Demo Preview Data • Checkpoint updates sync locally in this session.'}
            </span>
          </p>
        </section>
      )}
    </div>
  );
}
