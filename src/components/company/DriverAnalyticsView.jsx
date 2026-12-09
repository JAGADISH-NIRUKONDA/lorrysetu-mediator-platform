import React, { useMemo, useState } from 'react';
import {
  Users,
  Award,
  AlertTriangle,
  CheckCircle2,
  PlusCircle,
  Search,
  ShieldAlert,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';

const INCIDENT_CATEGORIES = [
  'Road accident',
  'Vehicle damage',
  'Customer complaint',
  'Traffic violation',
  'Unsafe driving report',
  'Vehicle breakdown',
  'Other',
];

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function DriverAnalyticsView({
  currentUser,
  drivers = [],
  initialIncidents = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const companyDrivers = useMemo(
    () => drivers.filter((d) => !d.companyId || d.companyId === companyId),
    [drivers, companyId]
  );

  const [incidents, setIncidents] = useState(() =>
    initialIncidents.map((i) => ({ ...i, companyId: i.companyId || companyId }))
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [incDriver, setIncDriver] = useState('');
  const [incCategory, setIncCategory] = useState('Vehicle breakdown');
  const [incSeverity, setIncSeverity] = useState('Medium');
  const [incDesc, setIncDesc] = useState('');
  const [incError, setIncError] = useState('');

  const verifiedIncidents = incidents.filter((i) => i.status === 'Verified');

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return incidents.filter((i) => {
      if (!q) return true;
      return `${i.driverName || ''} ${i.category || ''} ${i.description || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [incidents, searchQuery]);

  const handleReportIncident = (e) => {
    e.preventDefault();
    if (!incDriver.trim()) {
      setIncError('Driver name is required.');
      return;
    }
    if (!incDesc.trim()) {
      setIncError('Incident description is required.');
      return;
    }
    setIncidents((prev) => [
      {
        id: `INC-${Date.now().toString().slice(-4)}`,
        companyId,
        driverName: incDriver.trim(),
        category: incCategory,
        severity: incSeverity,
        description: incDesc.trim(),
        status: 'Reported',
        createdAt: new Date().toLocaleDateString('en-IN'),
      },
      ...prev,
    ]);
    setIncDriver('');
    setIncDesc('');
    setIncError('');
  };

  const handleIncidentStatus = (id, status) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
          Driver Performance & Safety Analytics
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Review driver trip metrics, safety incident reports, and performance leaderboard.
        </p>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CompanyKpiCard
          title="Registered Drivers"
          value={companyDrivers.length}
          icon={Users}
        />
        <CompanyKpiCard
          title="Active Drivers"
          value={
            companyDrivers.filter(
              (d) => d.status === 'Available' || d.status === 'On Trip'
            ).length
          }
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Reported Incidents"
          value={incidents.length}
          icon={AlertTriangle}
          accentClass="bg-amber-50 text-amber-700"
        />
        <CompanyKpiCard
          title="Verified Incidents"
          value={verifiedIncidents.length}
          icon={ShieldAlert}
          accentClass="bg-rose-50 text-rose-600"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Leaderboard */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#F97316]" />
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Driver Performance Leaderboard
            </h3>
          </div>

          {companyDrivers.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
              Insufficient driver trip history to rank drivers.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {companyDrivers.map((d) => (
                <div key={d.id} className="py-3 flex justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1E293B]">{d.fullName}</p>
                    <p className="text-slate-500">{d.status}</p>
                  </div>
                  <span className="text-slate-400 font-medium">
                    Insufficient trip data
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Report Safety Incident */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Report Safety Incident
          </h3>

          {incError && (
            <p className="text-xs font-bold text-rose-600">{incError}</p>
          )}

          <form onSubmit={handleReportIncident} className="space-y-3 text-xs">
            <input
              type="text"
              value={incDriver}
              onChange={(e) => setIncDriver(e.target.value)}
              placeholder="Driver name..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
            />

            <select
              value={incCategory}
              onChange={(e) => setIncCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B] bg-white"
            >
              {INCIDENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={incSeverity}
              onChange={(e) => setIncSeverity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B] bg-white"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  Severity: {s}
                </option>
              ))}
            </select>

            <textarea
              rows={3}
              value={incDesc}
              onChange={(e) => setIncDesc(e.target.value)}
              placeholder="Incident description..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Submit Incident</span>
            </button>
          </form>
        </section>
      </div>

      {/* Incident List */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Safety Incident Reports
          </h3>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search incidents..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium text-[#1E293B]"
            />
          </div>
        </div>

        {filteredIncidents.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No safety incidents recorded.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {filteredIncidents.map((inc) => (
              <div
                key={inc.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-[#1E293B]">
                    {inc.id} • {inc.driverName} ({inc.category} • {inc.severity})
                  </p>
                  <p className="text-slate-600">{inc.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#1E293B] font-bold">
                    {inc.status}
                  </span>
                  {inc.status === 'Reported' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleIncidentStatus(inc.id, 'Verified')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleIncidentStatus(inc.id, 'Rejected')}
                        className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 font-bold cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
