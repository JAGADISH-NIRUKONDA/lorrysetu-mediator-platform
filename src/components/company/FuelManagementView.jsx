import React, { useMemo, useState } from 'react';
import {
  Fuel,
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  IndianRupee,
  Gauge,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import FuelRecordModal from './FuelRecordModal';
import { formatINR } from '../../utils/finance';

export default function FuelManagementView({
  currentUser,
  trucks = [],
  initialRecords = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [records, setRecords] = useState(() =>
    initialRecords.map((r) => ({ ...r, companyId: r.companyId || companyId }))
  );

  const companyRecords = useMemo(
    () => records.filter((r) => !r.companyId || r.companyId === companyId),
    [records, companyId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [fuelTypeFilter, setFuelTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const lastOdometerByVehicle = useMemo(() => {
    const map = {};
    companyRecords.forEach((r) => {
      if (r.odometerKm != null) {
        const prev = map[r.vehicleReg] ?? 0;
        if (r.odometerKm > prev) map[r.vehicleReg] = r.odometerKm;
      }
    });
    return map;
  }, [companyRecords]);

  const metrics = useMemo(() => {
    const totalSpend = companyRecords.reduce(
      (s, r) => s + (Number(r.totalAmount) || 0),
      0
    );
    const totalLitres = companyRecords.reduce(
      (s, r) => s + (Number(r.quantity) || 0),
      0
    );
    const avgPrice = totalLitres > 0 ? totalSpend / totalLitres : 0;
    return { totalSpend, totalLitres, avgPrice };
  }, [companyRecords]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyRecords.filter((r) => {
      if (fuelTypeFilter !== 'All' && r.fuelType !== fuelTypeFilter) return false;
      if (q) {
        const hay = `${r.vehicleReg || ''} ${r.driverName || ''} ${r.stationName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companyRecords, searchQuery, fuelTypeFilter]);

  const handleSave = (saved) => {
    if (editingRecord) {
      setRecords((prev) =>
        prev.map((r) => (r.id === editingRecord.id ? { ...r, ...saved } : r))
      );
    } else {
      setRecords((prev) => [
        {
          ...saved,
          id: `FUEL-${Date.now().toString().slice(-4)}`,
          companyId,
        },
        ...prev,
      ]);
    }
    setModalOpen(false);
    setEditingRecord(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Fuel & Expense Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Track manual fuel purchases, odometer readings, and vehicle fuel expenditure.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRecord(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Fuel Record</span>
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CompanyKpiCard
          title="Total Fuel Spend"
          value={formatINR(metrics.totalSpend)}
          icon={IndianRupee}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
        <CompanyKpiCard
          title="Total Litres"
          value={`${metrics.totalLitres.toFixed(1)} L`}
          icon={Fuel}
          accentClass="bg-sky-50 text-sky-700"
        />
        <CompanyKpiCard
          title="Avg. Price / Unit"
          value={formatINR(metrics.avgPrice)}
          icon={IndianRupee}
        />
        <CompanyKpiCard
          title="Records"
          value={companyRecords.length}
          subtitle="Manual entries"
          icon={Gauge}
        />
      </section>

      {/* Filters */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vehicle reg, driver, or station..."
            aria-label="Search fuel records"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B]"
          />
        </div>

        <select
          value={fuelTypeFilter}
          onChange={(e) => setFuelTypeFilter(e.target.value)}
          aria-label="Filter by fuel type"
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white"
        >
          <option value="All">All Fuel Types</option>
          <option value="Diesel">Diesel</option>
          <option value="Petrol">Petrol</option>
          <option value="CNG">CNG</option>
          <option value="Electric">Electric</option>
          <option value="Other">Other</option>
        </select>
      </section>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Fuel className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-[#1E293B]">
            No fuel records yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add a fuel transaction to track vehicle consumption and expenses.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Vehicle</th>
                  <th className="py-3.5 px-4">Fuel & Qty</th>
                  <th className="py-3.5 px-4">Odometer</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-5">
                      <p className="font-extrabold text-[#1E293B]">{rec.vehicleReg}</p>
                      <p className="text-xs text-slate-500">
                        {rec.driverName || 'No driver'} • {rec.source || 'Manual Entry'}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#1E293B]">
                        {rec.quantity} L ({rec.fuelType})
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatINR(rec.pricePerUnit)}/unit
                      </p>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium">
                      {rec.odometerKm != null ? `${rec.odometerKm} km` : 'Missing'}
                    </td>
                    <td className="py-4 px-4 font-extrabold text-[#1E293B]">
                      {formatINR(rec.totalAmount)}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRecord(rec);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#F97316] text-xs font-bold text-[#1E293B] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(rec)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-xs font-bold text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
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

      <FuelRecordModal
        isOpen={modalOpen}
        editingRecord={editingRecord}
        trucks={trucks}
        lastOdometerByVehicle={lastOdometerByVehicle}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSave}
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
                  Delete Fuel Record {deleteTarget.id}?
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  This removes the fuel record from your local company list.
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
