import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

const MAINTENANCE_CATEGORIES = [
  'Regular servicing',
  'Engine maintenance',
  'Brake inspection',
  'Tyre replacement',
  'Battery maintenance',
  'Oil and filter replacement',
  'Electrical repairs',
  'Suspension maintenance',
  'Accident repairs',
  'Other',
];

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

function initialForm(record, trucks) {
  return {
    vehicleReg: record?.vehicleReg || trucks[0]?.regNumber || '',
    category: record?.category || 'Regular servicing',
    title: record?.title || '',
    description: record?.description || '',
    scheduledDate: record?.scheduledDate || '',
    targetOdometerKm: record?.targetOdometerKm || '',
    serviceCentre: record?.serviceCentre || '',
    estimatedCost: record?.estimatedCost || '',
    priority: record?.priority || 'Medium',
    notes: record?.notes || '',
  };
}

export default function ScheduleMaintenanceModal({
  isOpen,
  editingRecord,
  trucks = [],
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => initialForm(editingRecord, trucks));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(initialForm(editingRecord, trucks));
      setError('');
    }
  }, [isOpen, editingRecord, trucks]);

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
    if (!form.vehicleReg.trim()) {
      setError('Vehicle selection is required.');
      return;
    }
    if (!form.title.trim()) {
      setError('Service title is required.');
      return;
    }
    if (!form.scheduledDate) {
      setError('Scheduled date is required.');
      return;
    }
    onSave({
      ...editingRecord,
      ...form,
      title: form.title.trim(),
      estimatedCost: Number(form.estimatedCost) || 0,
      targetOdometerKm: form.targetOdometerKm ? Number(form.targetOdometerKm) : null,
      status: editingRecord?.status || 'Scheduled',
    });
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="maint-form-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between">
          <h3 id="maint-form-title" className="text-lg font-extrabold">
            {editingRecord ? `Edit Service ${editingRecord.id}` : 'Schedule Maintenance'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close maintenance form"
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
                Vehicle <span className="text-rose-500">*</span>
              </label>
              {trucks.length > 0 ? (
                <select
                  value={form.vehicleReg}
                  onChange={handleChange('vehicleReg')}
                  className={inputCls}
                >
                  {trucks.map((t) => (
                    <option key={t.id} value={t.regNumber}>
                      {t.regNumber} ({t.brand} {t.model})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.vehicleReg}
                  onChange={handleChange('vehicleReg')}
                  placeholder="e.g., AP 16 TZ 4491"
                  className={inputCls}
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Maintenance Category
              </label>
              <select
                value={form.category}
                onChange={handleChange('category')}
                className={inputCls}
              >
                {MAINTENANCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Service Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={handleChange('title')}
                placeholder="e.g., 50,000 km Periodic Engine & Brake Service"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Scheduled Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={form.scheduledDate}
                onChange={handleChange('scheduledDate')}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={handleChange('priority')}
                className={inputCls}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Estimated Cost (INR)
              </label>
              <input
                type="number"
                min="0"
                value={form.estimatedCost}
                onChange={handleChange('estimatedCost')}
                placeholder="e.g., 8500"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Service Centre / Garage
              </label>
              <input
                type="text"
                value={form.serviceCentre}
                onChange={handleChange('serviceCentre')}
                placeholder="e.g., Vijayawada Authorized Hub"
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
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
              <span>{editingRecord ? 'Save Changes' : 'Schedule Service'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
