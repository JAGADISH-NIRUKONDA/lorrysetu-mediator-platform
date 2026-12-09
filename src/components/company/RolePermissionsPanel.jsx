import React from 'react';
import { Shield } from 'lucide-react';
import { COMPANY_ROLES } from './StaffFormModal';

export const PERMISSION_KEYS = [
  { key: 'view_fleet', label: 'View Fleet' },
  { key: 'manage_fleet', label: 'Manage Fleet' },
  { key: 'view_drivers', label: 'View Drivers' },
  { key: 'manage_drivers', label: 'Manage Drivers' },
  { key: 'view_bookings', label: 'View Bookings' },
  { key: 'manage_bookings', label: 'Manage Bookings' },
  { key: 'bulk_allocation', label: 'Perform Bulk Allocations' },
  { key: 'view_earnings', label: 'View Company Earnings' },
  { key: 'manage_reports', label: 'Manage Reports' },
  { key: 'manage_staff', label: 'Manage Staff' },
];

export default function RolePermissionsPanel({
  selectedRole,
  onSelectRole,
  permissionsByRole,
  onTogglePermission,
}) {
  const isOwner = selectedRole === 'Company Owner';
  const activePerms = permissionsByRole[selectedRole] || [];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#F97316]/10 text-[#F97316] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Role & Permissions Matrix
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Configure access levels per company role (Company Owner is protected)
            </p>
          </div>
        </div>

        <select
          value={selectedRole}
          onChange={(e) => onSelectRole(e.target.value)}
          aria-label="Select role to configure"
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          {COMPANY_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {PERMISSION_KEYS.map((perm) => {
          const checked = isOwner || activePerms.includes(perm.key);
          return (
            <label
              key={perm.key}
              className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-bold transition-colors ${
                checked
                  ? 'bg-orange-50/50 border-[#F97316]/40 text-[#1E293B]'
                  : 'bg-[#F8FAFC] border-slate-200 text-slate-500'
              } ${isOwner ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={isOwner}
                onChange={() => onTogglePermission(selectedRole, perm.key)}
                className="w-4 h-4 accent-[#F97316] rounded"
              />
              <span>{perm.label}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
