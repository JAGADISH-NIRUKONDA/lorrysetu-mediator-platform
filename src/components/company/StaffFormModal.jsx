import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

export const COMPANY_ROLES = [
  'Company Owner',
  'Fleet Manager',
  'Operations Manager',
  'Booking Manager',
  'Finance Manager',
  'Staff Member',
];

function initialForm(staff) {
  return {
    fullName: staff?.fullName || '',
    email: staff?.email || '',
    phone: staff?.phone || '',
    department: staff?.department || 'Operations',
    designation: staff?.designation || '',
    role: staff?.role || 'Staff Member',
    status: staff?.status || 'Active',
    joiningDate: staff?.joiningDate || '',
  };
}

export default function StaffFormModal({
  isOpen,
  editingStaff,
  existingEmails = [],
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => initialForm(editingStaff));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(initialForm(editingStaff));
      setError('');
    }
  }, [isOpen, editingStaff]);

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
    if (!form.fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    const cleanEmail = form.email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Valid email address is required.');
      return;
    }
    const isDup = existingEmails.some(
      (em) =>
        em.toLowerCase() === cleanEmail &&
        (!editingStaff || editingStaff.email?.toLowerCase() !== cleanEmail)
    );
    if (isDup) {
      setError(`Staff member with email ${cleanEmail} already exists.`);
      return;
    }

    onSave({
      ...editingStaff,
      ...form,
      fullName: form.fullName.trim(),
      email: cleanEmail,
      phone: form.phone.trim(),
    });
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-form-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between">
          <h3 id="staff-form-title" className="text-lg font-extrabold">
            {editingStaff ? `Edit Staff: ${editingStaff.fullName}` : 'Add Staff Member'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close staff form"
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
                placeholder="e.g., Ramesh Kumar"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="e.g., ramesh@company.com"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="+91 98480 00000"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Assigned Role
              </label>
              <select
                value={form.role}
                onChange={handleChange('role')}
                disabled={editingStaff?.role === 'Company Owner'}
                className={inputCls}
              >
                {COMPANY_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Department
              </label>
              <input
                type="text"
                value={form.department}
                onChange={handleChange('department')}
                className={inputCls}
              />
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
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Invited">Invited</option>
              </select>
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
              <span>{editingStaff ? 'Save Changes' : 'Add Staff'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
