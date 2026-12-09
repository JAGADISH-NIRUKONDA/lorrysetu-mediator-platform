import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Truck,
  Users,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import { formatINR } from '../../utils/finance';

const DATE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'month', label: 'This month' },
  { id: 'custom', label: 'Custom range' },
];

const REPORT_CATEGORIES = [
  'All Reports',
  'Booking Performance',
  'Fleet Utilization',
  'Driver Performance',
  'Financial Performance',
];

export default function CompanyReportsView({
  currentUser,
  bookings = [],
  trucks = [],
  drivers = [],
  transactions = [],
  expenses = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';

  const [preset, setPreset] = useState('30d');
  const [category, setCategory] = useState('All Reports');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reportHistory, setReportHistory] = useState([]);

  const companyBookings = useMemo(
    () => bookings.filter((b) => !b.companyId || b.companyId === companyId),
    [bookings, companyId]
  );
  const companyTrucks = useMemo(
    () => trucks.filter((t) => !t.companyId || t.companyId === companyId),
    [trucks, companyId]
  );
  const companyDrivers = useMemo(
    () => drivers.filter((d) => !d.companyId || d.companyId === companyId),
    [drivers, companyId]
  );

  const completedBookings = companyBookings.filter(
    (b) => b.status === 'Completed' || b.status === 'Delivered'
  ).length;

  const activeTrucks = companyTrucks.filter(
    (t) => t.status === 'Assigned' || t.status === 'On Trip'
  ).length;
  const fleetUtilizationPct =
    companyTrucks.length > 0
      ? Math.round((activeTrucks / companyTrucks.length) * 100)
      : 0;

  const grossRevenue = transactions.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );
  const totalExpenses = expenses.reduce(
    (sum, e) => sum + (Number(e.amount) || 0),
    0
  );
  const netEarnings = grossRevenue - totalExpenses;

  const handleExportCsv = () => {
    const rows = [
      ['Report Category', category],
      ['Date Preset', preset],
      ['Generated At', new Date().toISOString()],
      ['Total Bookings', String(companyBookings.length)],
      ['Completed Bookings', String(completedBookings)],
      ['Total Trucks', String(companyTrucks.length)],
      ['Fleet Utilization %', `${fleetUtilizationPct}%`],
      ['Total Drivers', String(companyDrivers.length)],
      ['Gross Revenue (INR)', String(grossRevenue)],
      ['Total Expenses (INR)', String(totalExpenses)],
      ['Net Earnings (INR)', String(netEarnings)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lorrysetu-company-report-${preset}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setReportHistory((prev) => [
      {
        id: `RPT-${Date.now().toString().slice(-4)}`,
        name: `${category} (${preset})`,
        date: new Date().toLocaleString('en-IN'),
        format: 'CSV',
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Reports & Analytics
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Analyze booking performance, fleet utilization, driver activity, and financial results.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Overview KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <CompanyKpiCard
          title="Total Reports"
          value={reportHistory.length}
          icon={BarChart3}
        />
        <CompanyKpiCard
          title="Completed"
          value={completedBookings}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Fleet Util."
          value={`${fleetUtilizationPct}%`}
          icon={Truck}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
        <CompanyKpiCard
          title="Drivers"
          value={companyDrivers.length}
          icon={Users}
          accentClass="bg-sky-50 text-sky-700"
        />
        <CompanyKpiCard
          title="Bookings"
          value={companyBookings.length}
          icon={ClipboardList}
        />
        <CompanyKpiCard
          title="Net Earnings"
          value={formatINR(netEarnings)}
          icon={IndianRupee}
          accentClass="bg-emerald-50 text-emerald-700"
        />
      </section>

      {/* Filters */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Report category"
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white"
        >
          {REPORT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={preset}
          onChange={(e) => setPreset(e.target.value)}
          aria-label="Date range preset"
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white"
        >
          {DATE_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        {preset === 'custom' && (
          <>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="From date"
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B]"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="To date"
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B]"
            />
          </>
        )}
      </section>

      {/* Report History */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
        <h3 className="text-base font-extrabold text-[#1E293B]">
          Generated Report History
        </h3>
        {reportHistory.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
            No reports exported in this session yet. Click &quot;Export CSV&quot; to generate one.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {reportHistory.map((r) => (
              <div key={r.id} className="py-2.5 flex justify-between gap-2">
                <span className="font-bold text-[#1E293B]">
                  {r.id} • {r.name}
                </span>
                <span className="text-slate-500">
                  {r.format} • {r.date}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
