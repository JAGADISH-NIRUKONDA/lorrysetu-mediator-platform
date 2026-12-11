import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

const VEHICLE_TYPES = ['Open Body', 'Container', 'Trailer', 'Tipper', 'Tanker'];
const FUEL_TYPES = ['Diesel • BS6', 'Diesel • BS4', 'CNG', 'Electric'];
const FLEET_STATUSES = ['Available', 'Assigned', 'On Trip', 'Maintenance', 'Inactive'];

function initialForm(truck) {
  return {
    regNumber: truck?.regNumber || '',
    title: truck?.title || '',
    bodyType: truck?.bodyType || 'Open Body',
    brand: truck?.brand || '',
    model: truck?.model || '',
    year: truck?.year || new Date().getFullYear(),
    capacityTons: truck?.capacityTons || '',
    fuelType: truck?.fuelType || 'Diesel • BS6',
    insuranceExpiry: truck?.insuranceExpiry || '',
    registrationExpiry: truck?.registrationExpiry || '',
    permitExpiry: truck?.permitExpiry || '',
    status: truck?.status || 'Available',
    lastMaintenanceDate: truck?.lastMaintenanceDate || '',
    nextMaintenanceDate: truck?.nextMaintenanceDate || '',
    maintenanceNotes: truck?.maintenanceNotes || '',
    assignedDriver: truck?.assignedDriver || '',
  };
}

export default function FleetFormModal({
  isOpen,
  editingTruck,
  existingRegNumbers = [],
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => initialForm(editingTruck));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(initialForm(editingTruck));
      setError('');
    }
  }, [isOpen, editingTruck]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanReg = form.regNumber.trim().toUpperCase();
    if (!cleanReg) {
      setError('Vehicle registration number is required.');
      return;
    }
    if (!form.brand.trim() || !form.model.trim()) {
      setError('Manufacturer and model are required.');
      return;
    }
    const isDup = existingRegNumbers.some(
      (r) =>
        r.toUpperCase() === cleanReg &&
        (!editingTruck || editingTruck.regNumber?.toUpperCase() !== cleanReg)
    );
    if (isDup) {
      setError(`Registration number ${cleanReg} already exists in your fleet.`);
      return;
    }

    onSave({
      ...editingTruck,
      ...form,
      regNumber: cleanReg,
      title: form.title.trim() || `${form.brand.trim()} ${form.model.trim()}`,
    });
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fleet-form-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between">
          <h3 id="fleet-form-title" className="text-lg font-extrabold">
            {editingTruck ? `Edit Truck ${editingTruck.regNumber}` : 'Add New Truck'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close truck form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Registration Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.regNumber}
                onChange={handleChange('regNumber')}
                placeholder="e.g., AP 16 TZ 4491"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Truck Identifier / Name
              </label>
              <input
                type="text"
                value={form.title}
                onChange={handleChange('title')}
                placeholder="e.g., Fleet Unit 04"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Manufacturer <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.brand}
                onChange={handleChange('brand')}
                placeholder="e.g., Tata, Ashok Leyland"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Model <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.model}
                onChange={handleChange('model')}
                placeholder="e.g., Signa 3518"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Vehicle Type
              </label>
              <select
                value={form.bodyType}
                onChange={handleChange('bodyType')}
                className={inputCls}
              >
                {VEHICLE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={handleChange('status')}
                className={inputCls}
              >
                {FLEET_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Load Capacity (Tons)
              </label>
              <input
                type="number"
                min="1"
                value={form.capacityTons}
                onChange={handleChange('capacityTons')}
                placeholder="e.g., 25"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Fuel Type
              </label>
              <select
                value={form.fuelType}
                onChange={handleChange('fuelType')}
                className={inputCls}
              >
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Assigned Driver (Optional)
              </label>
              <input
                type="text"
                value={form.assignedDriver}
                onChange={handleChange('assignedDriver')}
                placeholder="Driver name"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Next Maintenance Date
              </label>
              <input
                type="date"
                value={form.nextMaintenanceDate}
                onChange={handleChange('nextMaintenanceDate')}
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{editingTruck ? 'Save Changes' : 'Add Truck'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
