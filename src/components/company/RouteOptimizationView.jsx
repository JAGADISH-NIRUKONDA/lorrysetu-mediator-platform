import React, { useMemo, useState } from 'react';
import {
  Route,
  MapPin,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Truck,
  Users,
  AlertTriangle,
  Save,
  IndianRupee,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import { formatINR } from '../../utils/finance';

export default function RouteOptimizationView({
  currentUser,
  trucks = [],
  drivers = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const availableTrucks = useMemo(
    () =>
      trucks.filter(
        (t) =>
          (!t.companyId || t.companyId === companyId) &&
          (t.status === 'Available' || !t.status)
      ),
    [trucks, companyId]
  );
  const availableDrivers = useMemo(
    () =>
      drivers.filter(
        (d) =>
          (!d.companyId || d.companyId === companyId) &&
          d.status === 'Available'
      ),
    [drivers, companyId]
  );

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [stops, setStops] = useState([]);
  const [newStop, setNewStop] = useState('');
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [distanceKm, setDistanceKm] = useState('');
  const [fuelEfficiencyKmL, setFuelEfficiencyKmL] = useState('');
  const [fuelPricePerL, setFuelPricePerL] = useState('');
  const [avoidTolls, setAvoidTolls] = useState(false);
  const [error, setError] = useState('');
  const [savedRoutes, setSavedRoutes] = useState([]);

  const dist = Number(distanceKm) || 0;
  const eff = Number(fuelEfficiencyKmL) || 0;
  const price = Number(fuelPricePerL) || 0;
  const hasCostInputs = dist > 0 && eff > 0 && price > 0;
  const estimatedFuelCost = hasCostInputs ? (dist / eff) * price : 0;

  const handleAddStop = () => {
    if (!newStop.trim()) return;
    setStops((prev) => [...prev, newStop.trim()]);
    setNewStop('');
  };

  const handleMoveStop = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= stops.length) return;
    setStops((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleSaveRoute = (e) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) {
      setError('Starting location and destination are required.');
      return;
    }
    setError('');
    const truck = availableTrucks.find((t) => t.id === selectedTruckId);
    const driver = availableDrivers.find((d) => d.id === selectedDriverId);

    setSavedRoutes((prev) => [
      {
        id: `RTE-${Date.now().toString().slice(-4)}`,
        origin: origin.trim(),
        destination: destination.trim(),
        stops: [...stops],
        truckReg: truck?.regNumber || 'Unassigned',
        driverName: driver?.fullName || 'Unassigned',
        distanceKm: dist > 0 ? dist : null,
        estimatedFuelCost: hasCostInputs ? estimatedFuelCost : null,
        avoidTolls,
        createdAt: new Date().toLocaleDateString('en-IN'),
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Route Optimization & Planning
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
              Deterministic Local Planner
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Plan multi-stop routes, assign available vehicles/drivers, and estimate fuel costs.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CompanyKpiCard
          title="Planned Routes"
          value={savedRoutes.length}
          icon={Route}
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
          title="Est. Fuel Cost"
          value={hasCostInputs ? formatINR(estimatedFuelCost) : 'Incomplete'}
          icon={IndianRupee}
        />
      </section>

      <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
        <AlertTriangle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
        <span>
          External routing provider (Google Maps Directions API) is not configured.
          Route geometry and live traffic are not fabricated; enter distance and
          fuel parameters for deterministic cost estimation.
        </span>
      </div>

      <form
        onSubmit={handleSaveRoute}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
      >
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Route & Multi-Stop Planner
          </h3>

          {error && (
            <p role="alert" className="text-xs font-bold text-rose-600">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-[#1E293B] mb-1">
                Starting Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g., Vijayawada, AP"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1E293B] mb-1">
                Destination <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Hyderabad, TS"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B]"
              />
            </div>
          </div>

          {/* Intermediate Stops */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#1E293B]">
              Intermediate Stops ({stops.length})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newStop}
                onChange={(e) => setNewStop(e.target.value)}
                placeholder="Add intermediate stop..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B]"
              />
              <button
                type="button"
                onClick={handleAddStop}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#1E293B] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            {stops.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {stops.map((stop, idx) => (
                  <li
                    key={`${stop}-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold text-[#1E293B]"
                  >
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                      {idx + 1}. {stop}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveStop(idx, -1)}
                        className="p-1 text-slate-500 hover:text-[#1E293B] cursor-pointer"
                        aria-label="Move stop up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStop(idx, 1)}
                        className="p-1 text-slate-500 hover:text-[#1E293B] cursor-pointer"
                        aria-label="Move stop down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setStops((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                        aria-label="Remove stop"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-[#1E293B] mb-1">
                Distance (km)
              </label>
              <input
                type="number"
                min="1"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                placeholder="e.g., 275"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#1E293B] mb-1">
                Fuel Efficiency (km/L)
              </label>
              <input
                type="number"
                min="0.5"
                step="0.1"
                value={fuelEfficiencyKmL}
                onChange={(e) => setFuelEfficiencyKmL(e.target.value)}
                placeholder="e.g., 4.5"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#1E293B] mb-1">
                Fuel Price (₹/L)
              </label>
              <input
                type="number"
                min="1"
                step="0.1"
                value={fuelPricePerL}
                onChange={(e) => setFuelPricePerL(e.target.value)}
                placeholder="e.g., 96"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#1E293B] cursor-pointer">
            <input
              type="checkbox"
              checked={avoidTolls}
              onChange={(e) => setAvoidTolls(e.target.checked)}
              className="w-4 h-4 accent-[#F97316] rounded"
            />
            <span>Avoid toll roads where possible</span>
          </label>
        </section>

        {/* Assignment & Save */}
        <aside className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Vehicle & Driver
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-[#1E293B] mb-1">
                Available Truck
              </label>
              <select
                value={selectedTruckId}
                onChange={(e) => setSelectedTruckId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B] bg-white"
              >
                <option value="">-- Optional --</option>
                {availableTrucks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.regNumber} ({t.bodyType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1E293B] mb-1">
                Available Driver
              </label>
              <select
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B] bg-white"
              >
                <option value="">-- Optional --</option>
                {availableDrivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Planned Route</span>
          </button>
        </aside>
      </form>

      {/* Saved Routes */}
      {savedRoutes.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Saved Routes
          </h3>
          <div className="divide-y divide-slate-100 text-xs">
            {savedRoutes.map((r) => (
              <div
                key={r.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-[#1E293B]">
                    {r.id} • {r.origin} → {r.destination}
                    {r.stops.length > 0 ? ` (${r.stops.length} stops)` : ''}
                  </p>
                  <p className="text-slate-500">
                    {r.truckReg} • {r.driverName}
                  </p>
                </div>
                <span className="font-bold text-[#1E293B]">
                  {r.estimatedFuelCost != null
                    ? formatINR(r.estimatedFuelCost)
                    : 'Cost estimate incomplete'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
