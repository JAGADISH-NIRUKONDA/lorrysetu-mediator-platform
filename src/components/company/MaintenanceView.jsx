import React, { useMemo, useState } from 'react';
import {
  Wrench,
  PlusCircle,
  Search,
  Truck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
  Play,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import ScheduleMaintenanceModal from './ScheduleMaintenanceModal';
import { formatINR } from '../../utils/finance';

export default function MaintenanceView({
  currentUser,
  trucks = [],
  initialSchedules = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [schedules, setSchedules] = useState(() =>
    initialSchedules.map((s) => ({ ...s, companyId: s.companyId || companyId }))
  );

  const companySchedules = useMemo(
    () => schedules.filter((s) => !s.companyId || s.companyId === companyId),
    [schedules, companyId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companySchedules.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.vehicleReg || ''} ${s.title || ''} ${s.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companySchedules, searchQuery, statusFilter]);

  const totalCost = companySchedules.reduce(
    (sum, s) => sum + (Number(s.actualCost ?? s.estimatedCost) || 0),
    0
  );

  const handleSave = (saved) => {
    setSchedules((prev) => [
      {
        ...saved,
        id: `MNT-${Date.now().toString().slice(-4)}`,
        companyId,
      },
      ...prev,
    ]);
    setModalOpen(false);
  };

  const handleStatusChange = (id, nextStatus) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Vehicle Maintenance & Service Scheduling
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Schedule services, track repairs, and review rule-based maintenance reminders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Schedule Service</span>
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <CompanyKpiCard
          title="Vehicles"
          value={trucks.length}
          icon={Truck}
        />
        <CompanyKpiCard
          title="Scheduled"
          value={companySchedules.filter((s) => s.status === 'Scheduled').length}
          icon={Clock}
          accentClass="bg-sky-50 text-sky-700"
        />
        <CompanyKpiCard
          title="In Progress"
          value={companySchedules.filter((s) => s.status === 'In Progress').length}
          icon={Wrench}
          accentClass="bg-amber-50 text-amber-700"
        />
        <CompanyKpiCard
          title="Overdue"
          value={companySchedules.filter((s) => s.status === 'Overdue').length}
          icon={AlertTriangle}
          accentClass="bg-rose-50 text-rose-600"
        />
        <CompanyKpiCard
          title="Maint. Spend"
          value={formatINR(totalCost)}
          icon={IndianRupee}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
      </section>

      {/* Explainable Maintenance Recommendations */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-2">
        <h3 className="text-sm font-extrabold text-[#1E293B]">
          Maintenance Recommendations
        </h3>
        {companySchedules.length === 0 ? (
          <p className="text-xs text-slate-500">
            Insufficient maintenance history. Schedule a service or configure
            service intervals to receive rule-based reminders.
          </p>
        ) : (
          <p className="text-xs text-slate-600">
            {companySchedules.filter((s) => s.status === 'Scheduled').length}{' '}
            upcoming scheduled service(s) recorded.
          </p>
        )}
      </section>

      {/* Filters */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vehicle, title, or category..."
            aria-label="Search maintenance records"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by maintenance status"
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Due Soon">Due Soon</option>
          <option value="Overdue">Overdue</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </section>

      {/* Records */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-[#1E293B]">
            No maintenance records found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Schedule a vehicle service to start tracking maintenance history.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Vehicle</th>
                  <th className="py-3.5 px-4">Service</th>
                  <th className="py-3.5 px-4">Scheduled</th>
                  <th className="py-3.5 px-4">Est. Cost</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-5 font-extrabold text-[#1E293B]">
                      {s.vehicleReg}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#1E293B]">{s.title}</p>
                      <p className="text-xs text-slate-500">{s.category}</p>
                    </td>
                    <td className="py-4 px-4 text-slate-600">{s.scheduledDate}</td>
                    <td className="py-4 px-4 font-bold text-[#1E293B]">
                      {formatINR(s.estimatedCost || 0)}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-[#1E293B] border border-slate-200">
                        {s.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {s.status === 'Scheduled' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(s.id, 'In Progress')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F97316] text-white text-xs font-bold cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>Start</span>
                          </button>
                        )}
                        {s.status === 'In Progress' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(s.id, 'Completed')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Complete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ScheduleMaintenanceModal
        isOpen={modalOpen}
        trucks={trucks}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
