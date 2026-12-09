import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  ClipboardList,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Sliders,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';

export default function DemandForecastView({
  currentUser,
  bookings = [],
  trucks = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const companyBookings = useMemo(
    () => bookings.filter((b) => !b.companyId || b.companyId === companyId),
    [bookings, companyId]
  );
  const companyTrucks = useMemo(
    () => trucks.filter((t) => !t.companyId || t.companyId === companyId),
    [trucks, companyId]
  );

  const [horizonDays, setHorizonDays] = useState(7);
  const [demandDeltaPct, setDemandDeltaPct] = useState(0);
  const [fleetDelta, setFleetDelta] = useState(0);

  const hasSufficientHistory = companyBookings.length >= 3;
  const avgDailyBookings = hasSufficientHistory
    ? companyBookings.length / 30
    : 0;
  const baseForecast = Math.round(avgDailyBookings * horizonDays);
  const simulatedForecast = Math.max(
    0,
    Math.round(baseForecast * (1 + demandDeltaPct / 100))
  );
  const simulatedFleet = Math.max(0, companyTrucks.length + fleetDelta);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Demand Forecasting & Load Prediction
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
              Moving Average Model
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Analyze historical booking volume, estimate upcoming load demand, and run capacity scenarios.
          </p>
        </div>

        <select
          value={horizonDays}
          onChange={(e) => setHorizonDays(Number(e.target.value))}
          aria-label="Forecast horizon"
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] bg-white self-start sm:self-auto"
        >
          <option value={7}>Horizon: 7 Days</option>
          <option value={14}>Horizon: 14 Days</option>
          <option value={30}>Horizon: 30 Days</option>
        </select>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CompanyKpiCard
          title="Actual Bookings"
          value={companyBookings.length}
          subtitle="Historical records"
          icon={ClipboardList}
        />
        <CompanyKpiCard
          title="Completed"
          value={
            companyBookings.filter(
              (b) => b.status === 'Completed' || b.status === 'Delivered'
            ).length
          }
          subtitle="Actual deliveries"
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Fleet Capacity"
          value={companyTrucks.length}
          subtitle="Registered trucks"
          icon={Truck}
        />
        <CompanyKpiCard
          title={`Forecast (${horizonDays}d)`}
          value={hasSufficientHistory ? baseForecast : 'Insufficient Data'}
          subtitle="Moving average estimate"
          icon={TrendingUp}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
      </section>

      {!hasSufficientHistory && (
        <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Insufficient historical data:</strong> At least 3 historical
            booking records are required to generate a moving-average demand
            forecast.
          </span>
        </div>
      )}

      {/* Scenario Planning */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#F97316]" />
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Scenario Planning
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-[#F97316] border border-orange-200">
            Simulation Only
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-[#1E293B] mb-1">
              Demand Adjustment ({demandDeltaPct > 0 ? `+${demandDeltaPct}%` : `${demandDeltaPct}%`})
            </label>
            <input
              type="range"
              min="-50"
              max="100"
              step="5"
              value={demandDeltaPct}
              onChange={(e) => setDemandDeltaPct(Number(e.target.value))}
              className="w-full lorry-slider"
            />
          </div>

          <div>
            <label className="block font-bold text-[#1E293B] mb-1">
              Fleet Size Adjustment ({fleetDelta > 0 ? `+${fleetDelta}` : fleetDelta} trucks)
            </label>
            <input
              type="range"
              min="-5"
              max="10"
              step="1"
              value={fleetDelta}
              onChange={(e) => setFleetDelta(Number(e.target.value))}
              className="w-full lorry-slider"
            />
          </div>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-slate-500">Simulated {horizonDays}-Day Demand:</span>
            <p className="text-base font-extrabold text-[#1E293B]">
              {hasSufficientHistory ? `${simulatedForecast} bookings` : 'Insufficient Data'}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Simulated Available Fleet:</span>
            <p className="text-base font-extrabold text-[#1E293B]">
              {simulatedFleet} trucks
            </p>
          </div>
        </div>
      </section>

      {/* Forecast Accuracy */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-2">
        <h3 className="text-base font-extrabold text-[#1E293B]">
          Forecast Accuracy Monitoring
        </h3>
        <p className="text-xs text-slate-500">
          Insufficient evaluation data. Accuracy metrics (MAE, RMSE) will be
          computed once historical forecast-versus-actual observations are recorded.
        </p>
      </section>
    </div>
  );
}
