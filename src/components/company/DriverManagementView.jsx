import React, { useMemo, useState } from 'react';
import {
  Users,
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import DriverStatusBadge from './DriverStatusBadge';
import DriverFormModal from './DriverFormModal';

const PAGE_SIZE = 6;

export default function DriverManagementView({
  currentUser,
  initialDrivers = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [drivers, setDrivers] = useState(() =>
    initialDrivers.map((d) => ({
      ...d,
      companyId: d.companyId || companyId,
      status: d.status || 'Available',
    }))
  );

  const companyDrivers = useMemo(
    () => drivers.filter((d) => !d.companyId || d.companyId === companyId),
    [drivers, companyId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyDrivers.filter((d) => {
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (q) {
        const hay = `${d.fullName || ''} ${d.phone || ''} ${d.licenceNumber || ''} ${d.assignedTruck || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companyDrivers, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSaveDriver = (saved) => {
    if (editingDriver) {
      setDrivers((prev) =>
        prev.map((d) => (d.id === editingDriver.id ? { ...d, ...saved } : d))
      );
    } else {
      const newDriver = {
        ...saved,
        id: `DRV-${Date.now().toString().slice(-4)}`,
        companyId,
      };
      setDrivers((prev) => [newDriver, ...prev]);
    }
    setFormOpen(false);
    setEditingDriver(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setDrivers((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Driver Roster Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage company drivers, licence verification, availability, and truck assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingDriver(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Driver</span>
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <CompanyKpiCard
          title="Total Drivers"
          value={companyDrivers.length}
          icon={Users}
        />
        <CompanyKpiCard
          title="Available"
          value={companyDrivers.filter((d) => d.status === 'Available').length}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Assigned"
          value={companyDrivers.filter((d) => d.status === 'Assigned').length}
          accentClass="bg-sky-50 text-sky-700"
        />
        <CompanyKpiCard
          title="On Trip"
          value={companyDrivers.filter((d) => d.status === 'On Trip').length}
          accentClass="bg-orange-50 text-[#F97316]"
        />
        <CompanyKpiCard
          title="Inactive"
          value={companyDrivers.filter((d) => d.status === 'Inactive').length}
          accentClass="bg-slate-100 text-slate-500"
        />
      </section>

      {/* Filters */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone, licence, or truck..."
            aria-label="Search drivers"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by driver status"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Assigned">Assigned</option>
          <option value="On Trip">On Trip</option>
          <option value="On Leave">On Leave</option>
          <option value="Inactive">Inactive</option>
        </select>
      </section>

      {/* Roster */}
      {paginated.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-[#1E293B]">
            No drivers found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add a driver to your company roster or adjust your search filters.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Driver</th>
                  <th className="py-3.5 px-4">Licence</th>
                  <th className="py-3.5 px-4">Assigned Truck</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {paginated.map((driver) => (
                  <tr
                    key={driver.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <p className="font-extrabold text-[#1E293B]">
                        {driver.fullName}
                      </p>
                      <p className="text-xs text-slate-500">{driver.phone}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-[#1E293B]">
                        {driver.licenceNumber}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        {driver.documentVerified && (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                        <span>
                          {driver.licenceExpiry
                            ? `Exp: ${driver.licenceExpiry}`
                            : 'No expiry set'}
                        </span>
                      </p>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium">
                      {driver.assignedTruck || 'Unassigned'}
                    </td>
                    <td className="py-4 px-4">
                      <DriverStatusBadge status={driver.status} />
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDriver(driver);
                            setFormOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#F97316] hover:text-[#F97316] text-xs font-bold text-[#1E293B] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(driver)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-xs font-bold text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs font-bold text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      <DriverFormModal
        isOpen={formOpen}
        editingDriver={editingDriver}
        existingLicences={companyDrivers.map((d) => d.licenceNumber || '')}
        onClose={() => {
          setFormOpen(false);
          setEditingDriver(null);
        }}
        onSave={handleSaveDriver}
      />

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  Remove {deleteTarget.fullName}?
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  This removes the driver from your local company roster.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
