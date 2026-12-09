import React, { useMemo, useState } from 'react';
import {
  Truck,
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  Wrench,
  AlertTriangle,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import FleetStatusBadge from './FleetStatusBadge';
import FleetFormModal from './FleetFormModal';

const PAGE_SIZE = 6;

export default function FleetManagementView({
  currentUser,
  initialTrucks = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [fleet, setFleet] = useState(() =>
    initialTrucks.map((t) => ({
      ...t,
      companyId: t.companyId || companyId,
      status: t.status || 'Available',
    }))
  );

  const companyFleet = useMemo(
    () => fleet.filter((t) => !t.companyId || t.companyId === companyId),
    [fleet, companyId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTruck, setEditingTruck] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyFleet.filter((t) => {
      if (typeFilter !== 'All' && t.bodyType !== typeFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (q) {
        const hay = `${t.regNumber || ''} ${t.title || ''} ${t.brand || ''} ${t.model || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companyFleet, searchQuery, typeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSaveTruck = (saved) => {
    if (editingTruck) {
      setFleet((prev) =>
        prev.map((t) => (t.id === editingTruck.id ? { ...t, ...saved } : t))
      );
    } else {
      const newTruck = {
        ...saved,
        id: `TRK-${Date.now().toString().slice(-4)}`,
        companyId,
      };
      setFleet((prev) => [newTruck, ...prev]);
    }
    setFormOpen(false);
    setEditingTruck(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setFleet((prev) => prev.filter((t) => t.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Fleet Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage company trucks, availability, maintenance schedules, and driver assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTruck(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Truck</span>
        </button>
      </div>

      {/* Fleet KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <CompanyKpiCard title="Total" value={companyFleet.length} icon={Truck} />
        <CompanyKpiCard
          title="Available"
          value={companyFleet.filter((t) => t.status === 'Available').length}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Assigned"
          value={companyFleet.filter((t) => t.status === 'Assigned').length}
          accentClass="bg-sky-50 text-sky-700"
        />
        <CompanyKpiCard
          title="On Trip"
          value={companyFleet.filter((t) => t.status === 'On Trip').length}
          accentClass="bg-orange-50 text-[#F97316]"
        />
        <CompanyKpiCard
          title="Maintenance"
          value={companyFleet.filter((t) => t.status === 'Maintenance').length}
          icon={Wrench}
          accentClass="bg-amber-50 text-amber-700"
        />
        <CompanyKpiCard
          title="Inactive"
          value={companyFleet.filter((t) => t.status === 'Inactive').length}
          accentClass="bg-slate-100 text-slate-500"
        />
      </section>

      {/* Filters */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search registration or model..."
            aria-label="Search fleet"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by vehicle type"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          <option value="All">All Vehicle Types</option>
          <option value="Open Body">Open Body</option>
          <option value="Container">Container</option>
          <option value="Trailer">Trailer</option>
          <option value="Tipper">Tipper</option>
          <option value="Tanker">Tanker</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by availability"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Assigned">Assigned</option>
          <option value="On Trip">On Trip</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Inactive">Inactive</option>
        </select>
      </section>

      {/* Fleet List */}
      {paginated.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Truck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-[#1E293B]">
            No trucks found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add a truck to your fleet or adjust your search filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {paginated.map((truck) => (
            <article
              key={truck.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-[#1E293B]">
                      {truck.regNumber}
                    </p>
                    <p className="text-xs text-slate-500 font-medium">
                      {truck.title || `${truck.brand} ${truck.model}`}
                    </p>
                  </div>
                  <FleetStatusBadge status={truck.status} />
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>
                    Type: <strong className="text-[#1E293B]">{truck.bodyType}</strong>
                    {truck.capacityTons ? ` • ${truck.capacityTons} Tons` : ''}
                  </p>
                  <p>
                    Driver:{' '}
                    <strong className="text-[#1E293B]">
                      {truck.assignedDriver || 'Unassigned'}
                    </strong>
                  </p>
                  {truck.nextMaintenanceDate && (
                    <p>Next Maintenance: {truck.nextMaintenanceDate}</p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingTruck(truck);
                    setFormOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#F97316] hover:text-[#F97316] text-xs font-bold text-[#1E293B] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(truck)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-xs font-bold text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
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

      <FleetFormModal
        isOpen={formOpen}
        editingTruck={editingTruck}
        existingRegNumbers={companyFleet.map((t) => t.regNumber || '')}
        onClose={() => {
          setFormOpen(false);
          setEditingTruck(null);
        }}
        onSave={handleSaveTruck}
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
                  Delete Truck {deleteTarget.regNumber}?
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  This removes the vehicle from your local company fleet list.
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
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
