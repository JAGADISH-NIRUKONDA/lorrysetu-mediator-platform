import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Truck,
  MapPin,
  Weight,
  AlertCircle,
  IndianRupee,
  ShieldCheck,
  RotateCcw,
  Route,
  Fuel,
} from 'lucide-react';
import {
  calculateFreight,
  FREIGHT_TRUCK_TYPES,
  TRUCK_RATE_CONFIG,
  FUEL_SURCHARGE_RATE,
  MAX_DISTANCE_KM,
  MAX_WEIGHT_TONS,
} from '../utils/fareCalculator';
import { POPULAR_CORRIDORS } from '../utils/routeMatrix';
import { formatINR } from '../utils/finance';

const INITIAL_FORM = {
  distanceKm: '280',
  weightTons: '15',
  truckType: 'Open Body',
};

function validateSingleField(rawValue, label, unit, maxLimit) {
  if (rawValue === '' || String(rawValue).trim() === '') {
    return `${label} is required.`;
  }
  const num = Number(rawValue);
  if (!Number.isFinite(num)) {
    return `Enter a valid numeric ${label.toLowerCase()}.`;
  }
  if (num <= 0) {
    return `${label} must be greater than 0 ${unit}.`;
  }
  if (maxLimit && num > maxLimit) {
    return `${label} cannot exceed ${maxLimit.toLocaleString('en-IN')} ${unit}.`;
  }
  return '';
}

export default function FareCalculator() {
  const [selectedCorridor, setSelectedCorridor] = useState('');
  const [distanceKm, setDistanceKm] = useState(INITIAL_FORM.distanceKm);
  const [weightTons, setWeightTons] = useState(INITIAL_FORM.weightTons);
  const [truckType, setTruckType] = useState(INITIAL_FORM.truckType);
  const [includeFuelSurcharge, setIncludeFuelSurcharge] = useState(false);

  const distanceError = useMemo(
    () => validateSingleField(distanceKm, 'Distance', 'km', MAX_DISTANCE_KM),
    [distanceKm]
  );

  const weightError = useMemo(
    () => validateSingleField(weightTons, 'Load weight', 'tons', MAX_WEIGHT_TONS),
    [weightTons]
  );

  const breakdown = useMemo(
    () =>
      calculateFreight({
        distanceKm,
        weightTons,
        truckType,
        includeFuelSurcharge,
      }),
    [distanceKm, weightTons, truckType, includeFuelSurcharge]
  );

  const activeRate = TRUCK_RATE_CONFIG[truckType];
  const commissionPercent = Math.round(breakdown.commissionRate * 100);
  const fuelSurchargePercent = Math.round(FUEL_SURCHARGE_RATE * 100);

  const handleCorridorChange = (value) => {
    setSelectedCorridor(value);
    if (!value) return;
    const match = POPULAR_CORRIDORS.find(
      (c) => `${c.routeFrom}__${c.routeTo}` === value
    );
    if (match) {
      setDistanceKm(String(match.distanceKm));
    }
  };

  const handleReset = () => {
    setSelectedCorridor('');
    setDistanceKm(INITIAL_FORM.distanceKm);
    setWeightTons(INITIAL_FORM.weightTons);
    setTruckType(INITIAL_FORM.truckType);
    setIncludeFuelSurcharge(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <section className="bg-[#1E293B] text-white rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F97316]/20 border border-[#F97316]/40 text-[#F97316] text-xs font-extrabold uppercase tracking-wider mb-2">
              <Calculator className="w-3.5 h-3.5" />
              <span>Transparent Freight Estimator</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Freight &amp; Commission Calculator
            </h1>
            <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
              Estimate trip freight charges and the flat {commissionPercent}% LorrySetu mediator fee in real time before locking a load.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 self-start sm:self-center px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sample</span>
          </button>
        </div>
      </section>

      {/* Calculator Card */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Inputs */}
          <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-slate-200">
            <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
              Trip Parameters
            </h2>

            {/* Quick Route Selector */}
            <div>
              <label
                htmlFor="fare-quick-route"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Quick Route
              </label>
              <div className="relative">
                <Route className="w-4 h-4 text-[#F97316] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="fare-quick-route"
                  value={selectedCorridor}
                  onChange={(e) => handleCorridorChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none bg-white text-sm sm:text-base font-bold text-[#1E293B] cursor-pointer"
                >
                  <option value="">Custom distance (enter manually)</option>
                  {POPULAR_CORRIDORS.map((corridor) => {
                    const key = `${corridor.routeFrom}__${corridor.routeTo}`;
                    return (
                      <option key={key} value={key}>
                        {corridor.routeFrom} → {corridor.routeTo} ({corridor.distanceKm} km)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Distance Input */}
            <div>
              <label
                htmlFor="fare-distance"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Distance (km)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#F97316] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="fare-distance"
                  type="number"
                  min="1"
                  max={MAX_DISTANCE_KM}
                  step="any"
                  inputMode="decimal"
                  value={distanceKm}
                  onChange={(e) => {
                    setSelectedCorridor('');
                    setDistanceKm(e.target.value);
                  }}
                  placeholder="e.g. 280"
                  aria-invalid={Boolean(distanceError)}
                  className={`w-full pl-10 pr-12 py-3 rounded-xl border-2 bg-[#F8FAFC] text-base font-bold text-[#1E293B] focus:outline-none transition-colors ${
                    distanceError
                      ? 'border-red-500 focus:border-red-600 bg-red-50/40'
                      : 'border-slate-200 focus:border-[#1E293B]'
                  }`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-500">
                  km
                </span>
              </div>
              {distanceError && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{distanceError}</span>
                </p>
              )}
            </div>

            {/* Load Weight Input */}
            <div>
              <label
                htmlFor="fare-weight"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Load Weight (tons)
              </label>
              <div className="relative">
                <Weight className="w-4 h-4 text-[#1E293B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="fare-weight"
                  type="number"
                  min="0.5"
                  max={MAX_WEIGHT_TONS}
                  step="any"
                  inputMode="decimal"
                  value={weightTons}
                  onChange={(e) => setWeightTons(e.target.value)}
                  placeholder="e.g. 15"
                  aria-invalid={Boolean(weightError)}
                  className={`w-full pl-10 pr-14 py-3 rounded-xl border-2 bg-[#F8FAFC] text-base font-bold text-[#1E293B] focus:outline-none transition-colors ${
                    weightError
                      ? 'border-red-500 focus:border-red-600 bg-red-50/40'
                      : 'border-slate-200 focus:border-[#1E293B]'
                  }`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-500">
                  tons
                </span>
              </div>
              {weightError && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{weightError}</span>
                </p>
              )}
            </div>

            {/* Truck Type Dropdown */}
            <div>
              <label
                htmlFor="fare-truck-type"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Truck Type
              </label>
              <div className="relative">
                <Truck className="w-4 h-4 text-[#16A34A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="fare-truck-type"
                  value={truckType}
                  onChange={(e) => setTruckType(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none bg-white text-base font-bold text-[#1E293B] cursor-pointer"
                >
                  {FREIGHT_TRUCK_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              {activeRate && (
                <p className="mt-2 text-xs font-semibold text-slate-500">
                  Base Tariff ({activeRate.label}):{' '}
                  <span className="font-bold text-[#1E293B]">
                    ₹{activeRate.ratePerKm}/km
                  </span>{' '}
                  +{' '}
                  <span className="font-bold text-[#1E293B]">
                    ₹{activeRate.ratePerTonKm}/ton-km
                  </span>
                </p>
              )}
            </div>

            {/* Fuel Surcharge Toggle */}
            <label
              htmlFor="fare-fuel-surcharge"
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border-2 border-slate-200 bg-[#F8FAFC] hover:border-slate-300 cursor-pointer transition-colors"
            >
              <div className="flex items-start gap-2.5">
                <Fuel className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-sm font-extrabold text-[#1E293B]">
                    Include Fuel Surcharge ({fuelSurchargePercent}%)
                  </span>
                  <span className="block text-xs font-semibold text-slate-500">
                    Adds transparent {fuelSurchargePercent}% highway diesel adjustment to base freight
                  </span>
                </div>
              </div>
              <input
                id="fare-fuel-surcharge"
                type="checkbox"
                checked={includeFuelSurcharge}
                onChange={(e) => setIncludeFuelSurcharge(e.target.checked)}
                className="w-5 h-5 accent-[#F97316] rounded cursor-pointer shrink-0"
              />
            </label>
          </div>

          {/* Right: Live Itemized Breakdown */}
          <div className="lg:col-span-5 bg-[#F8FAFC] p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-[#F97316]" />
                  <span>Itemized Fare Breakdown</span>
                </h2>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide ${
                    breakdown.isValid
                      ? 'bg-green-100 text-[#16A34A]'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {breakdown.isValid ? 'Live Quote' : 'Invalid Input'}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-600">
                    Base Freight ({breakdown.isValid ? `${breakdown.distanceKm} km × ${breakdown.weightTons} t` : '—'})
                  </span>
                  <span className="font-extrabold text-[#1E293B]">
                    {formatINR(breakdown.baseFreight)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-600">
                    Mediator Commission ({commissionPercent}%)
                  </span>
                  <span className="font-extrabold text-[#F97316]">
                    + {formatINR(breakdown.mediatorFee)}
                  </span>
                </div>

                {includeFuelSurcharge && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-600">
                      Fuel Surcharge ({fuelSurchargePercent}%)
                    </span>
                    <span className="font-extrabold text-amber-700">
                      + {formatINR(breakdown.fuelSurcharge)}
                    </span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-extrabold uppercase tracking-wide text-[#1E293B]">
                    Net Payable
                  </span>
                  <span className="text-2xl font-extrabold text-[#16A34A]">
                    {formatINR(breakdown.netPayable)}
                  </span>
                </div>
              </div>

              {!breakdown.isValid && breakdown.error && (
                <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{breakdown.error}</span>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-[#1E293B] text-white p-3.5 text-xs flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <p className="text-slate-200 leading-relaxed">
                Zero hidden charges. Itemized fields match the LorrySetu Trip Invoice &amp; Receipt schedule.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
