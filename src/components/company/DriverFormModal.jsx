import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

const DRIVER_STATUSES = [
  'Available',
  'Assigned',
  'On Trip',
  'On Leave',
  'Inactive',
];

function initialForm(driver) {
  return {
    fullName: driver?.fullName || '',
    phone: driver?.phone || '',
    email: driver?.email || '',
    licenceNumber: driver?.licenceNumber || '',
    licenceExpiry: driver?.licenceExpiry || '',
    experienceYears: driver?.experienceYears || '',
    assignedTruck: driver?.assignedTruck || '',
    status: driver?.status || 'Available',
    emergencyContact: driver?.emergencyContact || '',
    documentVerified: driver?.documentVerified ?? false,
  };
}

export default function DriverFormModal({
  isOpen,
  editingDriver,
  existingLicences = [],
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => initialForm(editingDriver));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(initialForm(editingDriver));
      setError('');
    }
  }, [isOpen, editingDriver]);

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
    const val =
      e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError('Driver full name is required.');
      return;
    }
    if (!form.phone.trim()) {
      setError('Phone number is required.');
      return;
    }
    const cleanLic = form.licenceNumber.trim().toUpperCase();
    if (!cleanLic) {
      setError('Driving licence number is required.');
      return;
    }
    const isDup = existingLicences.some(
      (l) =>
        l.toUpperCase() === cleanLic &&
        (!editingDriver ||
          editingDriver.licenceNumber?.toUpperCase() !== cleanLic)
    );
    if (isDup) {
      setError(`Licence number ${cleanLic} already exists in your roster.`);
      return;
    }

    onSave({
      ...editingDriver,
      ...form,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      licenceNumber: cleanLic,
    });
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="driver-form-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between">
          <h3 id="driver-form-title" className="text-lg font-extrabold">
            {editingDriver
              ? `Edit Driver: ${editingDriver.fullName}`
              : 'Add New Driver'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close driver form"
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
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={handleChange('fullName')}
                placeholder="e.g., Srinivas Rao"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="e.g., +91 98480 12345"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Driving Licence Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.licenceNumber}
                onChange={handleChange('licenceNumber')}
                placeholder="e.g., AP16-2018-0044123"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Licence Expiry Date
              </label>
              <input
                type="date"
                value={form.licenceExpiry}
                onChange={handleChange('licenceExpiry')}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Availability Status
              </label>
              <select
                value={form.status}
                onChange={handleChange('status')}
                className={inputCls}
              >
                {DRIVER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Assigned Truck (Optional)
              </label>
              <input
                type="text"
                value={form.assignedTruck}
                onChange={handleChange('assignedTruck')}
                placeholder="e.g., AP 16 TZ 4491"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={handleChange('experienceYears')}
                placeholder="e.g., 8"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Emergency Contact
              </label>
              <input
                type="text"
                value={form.emergencyContact}
                onChange={handleChange('emergencyContact')}
                placeholder="Phone number"
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2 flex items-center gap-2 pt-1">
              <input
                id="doc-verified"
                type="checkbox"
                checked={form.documentVerified}
                onChange={handleChange('documentVerified')}
                className="w-4 h-4 accent-[#F97316] rounded"
              />
              <label
                htmlFor="doc-verified"
                className="text-xs font-bold text-[#1E293B]"
              >
                Driving licence & KYC documents verified
              </label>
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
              <span>{editingDriver ? 'Save Changes' : 'Add Driver'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
