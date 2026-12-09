import React, { useMemo, useState } from 'react';
import { Wallet, Fuel, PlusCircle, IndianRupee, Receipt } from 'lucide-react';
import { formatINR } from '../../utils/finance';

const DEFAULT_PAYOUTS = [
  { id: 'TRP-8401', route: 'Vijayawada → Chennai', status: 'In Transit', payoutINR: 18500 },
  { id: 'TRP-8405', route: 'Guntur → Hyderabad', status: 'Assigned', payoutINR: 12400 },
  { id: 'TRP-8392', route: 'Hyderabad → Bengaluru', status: 'Delivered', payoutINR: 24200 },
];

const DEFAULT_FUEL_LOGS = [
  {
    id: 'FUEL-101',
    tripId: 'TRP-8401',
    station: 'IOCL Highway Plaza, Ongole',
    liters: 120,
    amountINR: 11280,
    loggedAt: 'Today, 10:15 AM',
  },
  {
    id: 'FUEL-098',
    tripId: 'TRP-8392',
    station: 'HPCL Freight Pump, Kurnool',
    liters: 145,
    amountINR: 13630,
    loggedAt: '2 days ago',
  },
];

export default function DriverEarningsView({
  payouts = DEFAULT_PAYOUTS,
  fuelLogs: externalFuelLogs,
  onAddFuelLog,
}) {
  const [localFuelLogs, setLocalFuelLogs] = useState(DEFAULT_FUEL_LOGS);
  const [station, setStation] = useState('');
  const [liters, setLiters] = useState('');
  const [amountINR, setAmountINR] = useState('');
  const [tripId, setTripId] = useState(payouts[0]?.id || 'TRP-8401');
  const [formError, setFormError] = useState('');

  const fuelLogs = externalFuelLogs || localFuelLogs;

  const summary = useMemo(() => {
    const gross = payouts.reduce((sum, p) => sum + Math.max(0, Number(p.payoutINR) || 0), 0);
    const fuel = fuelLogs.reduce((sum, f) => sum + Math.max(0, Number(f.amountINR) || 0), 0);
    const totalLiters = fuelLogs.reduce((sum, f) => sum + Math.max(0, Number(f.liters) || 0), 0);
    return {
      gross,
      fuel,
      net: gross - fuel,
      totalLiters,
    };
  }, [payouts, fuelLogs]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanStation = station.trim();
    const numLiters = Number(liters);
    const numAmount = Number(amountINR);

    if (!cleanStation) {
      setFormError('Please enter the fuel station or highway toll name.');
      return;
    }
    if (!Number.isFinite(numLiters) || numLiters <= 0) {
      setFormError('Please enter valid fuel liters greater than 0.');
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setFormError('Please enter a valid expense amount in INR.');
      return;
    }

    const newEntry = {
      id: `FUEL-${Date.now().toString().slice(-4)}`,
      tripId,
      station: cleanStation,
      liters: numLiters,
      amountINR: Math.round(numAmount),
      loggedAt: 'Just now',
    };

    if (onAddFuelLog) {
      onAddFuelLog(newEntry);
    } else {
      setLocalFuelLogs((prev) => [newEntry, ...prev]);
    }

    setStation('');
    setLiters('');
    setAmountINR('');
    setFormError('');
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Gross Trip Payouts
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
            {formatINR(summary.gross)}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Across {payouts.length} assigned trips
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Diesel & Highway Spend
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#F97316]">
            {formatINR(summary.fuel)}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {summary.totalLiters} L logged across {fuelLogs.length} entries
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Net Take-Home Balance
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#16A34A]">
            {formatINR(summary.net)}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Gross payouts minus logged fuel spend
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Log Fuel Expense Form */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <Fuel className="w-5 h-5 text-[#F97316]" />
            <span>Log Diesel / Highway Expense</span>
          </h2>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Record diesel fills to keep your trip take-home summary accurate.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
            <div>
              <label
                htmlFor="fuel-trip-id"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Trip Reference
              </label>
              <select
                id="fuel-trip-id"
                value={tripId}
                onChange={(e) => setTripId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-[#1E293B] bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
              >
                {payouts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} ({p.route})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="fuel-station"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Fuel Station / Location
              </label>
              <input
                id="fuel-station"
                type="text"
                value={station}
                onChange={(e) => setStation(e.target.value)}
                placeholder="e.g. BPCL Highway Pump, Nellore"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="fuel-liters"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Diesel (Liters)
                </label>
                <input
                  id="fuel-liters"
                  type="number"
                  min="1"
                  value={liters}
                  onChange={(e) => setLiters(e.target.value)}
                  placeholder="80"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="fuel-amount"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Amount (₹)
                </label>
                <input
                  id="fuel-amount"
                  type="number"
                  min="1"
                  value={amountINR}
                  onChange={(e) => setAmountINR(e.target.value)}
                  placeholder="7520"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-bold text-red-600">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-extrabold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Fuel Entry</span>
            </button>
          </form>
        </section>

        {/* Fuel Log & Payout History */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
              <Receipt className="w-5 h-5 text-[#1E293B]" />
              <span>Recent Fuel Entries</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-slate-200 text-[#1E293B]">
              {fuelLogs.length}
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {fuelLogs.map((entry) => (
              <div
                key={entry.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#1E293B] truncate">
                    {entry.station}
                  </p>
                  <p className="text-xs font-semibold text-slate-500">
                    {entry.tripId} • {entry.liters} L • {entry.loggedAt}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#F97316] inline-flex items-center shrink-0">
                  <IndianRupee className="w-3.5 h-3.5" />
                  {formatINR(entry.amountINR).replace('₹', '')}
                </span>
              </div>
            ))}
          </div>

          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Wallet className="w-4 h-4 text-[#16A34A]" />
            <span>Demo Preview Data • Fuel logs update locally in this session.</span>
          </div>
        </section>
      </div>
    </div>
  );
}
