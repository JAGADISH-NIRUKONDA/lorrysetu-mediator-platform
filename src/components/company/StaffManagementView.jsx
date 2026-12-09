import React, { useMemo, useState } from 'react';
import {
  Users,
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  Shield,
  Mail,
  AlertTriangle,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import StaffFormModal, { COMPANY_ROLES } from './StaffFormModal';
import RolePermissionsPanel from './RolePermissionsPanel';

const DEFAULT_PERMISSIONS = {
  'Fleet Manager': ['view_fleet', 'manage_fleet', 'view_drivers', 'manage_drivers'],
  'Operations Manager': ['view_fleet', 'view_drivers', 'view_bookings', 'manage_bookings', 'bulk_allocation'],
  'Booking Manager': ['view_bookings', 'manage_bookings', 'view_fleet'],
  'Finance Manager': ['view_earnings', 'manage_reports', 'view_bookings'],
  'Staff Member': ['view_fleet', 'view_bookings'],
};

export default function StaffManagementView({
  currentUser,
  initialStaff = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [staffList, setStaffList] = useState(() =>
    initialStaff.map((s) => ({
      ...s,
      companyId: s.companyId || companyId,
    }))
  );

  const companyStaff = useMemo(
    () => staffList.filter((s) => !s.companyId || s.companyId === companyId),
    [staffList, companyId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedRole, setSelectedRole] = useState('Fleet Manager');
  const [permissionsByRole, setPermissionsByRole] = useState(DEFAULT_PERMISSIONS);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyStaff.filter((s) => {
      if (roleFilter !== 'All' && s.role !== roleFilter) return false;
      if (q) {
        const hay = `${s.fullName || ''} ${s.email || ''} ${s.department || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companyStaff, searchQuery, roleFilter]);

  const handleSaveStaff = (saved) => {
    if (editingStaff) {
      setStaffList((prev) =>
        prev.map((s) => (s.id === editingStaff.id ? { ...s, ...saved } : s))
      );
    } else {
      const newStaff = {
        ...saved,
        id: `STF-${Date.now().toString().slice(-4)}`,
        companyId,
      };
      setStaffList((prev) => [newStaff, ...prev]);
    }
    setFormOpen(false);
    setEditingStaff(null);
  };

  const handleTogglePermission = (role, permKey) => {
    if (role === 'Company Owner') return;
    setPermissionsByRole((prev) => {
      const current = prev[role] || [];
      const exists = current.includes(permKey);
      return {
        ...prev,
        [role]: exists
          ? current.filter((p) => p !== permKey)
          : [...current, permKey],
      };
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.role === 'Company Owner') {
      setDeleteTarget(null);
      return;
    }
    setStaffList((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Staff & Role Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage company staff, invitations, and role-based permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingStaff(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Staff</span>
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <CompanyKpiCard
          title="Total Staff"
          value={companyStaff.length}
          icon={Users}
        />
        <CompanyKpiCard
          title="Active Staff"
          value={companyStaff.filter((s) => s.status === 'Active').length}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Inactive Staff"
          value={companyStaff.filter((s) => s.status === 'Inactive').length}
          accentClass="bg-slate-100 text-slate-500"
        />
        <CompanyKpiCard
          title="Pending Invites"
          value={companyStaff.filter((s) => s.status === 'Invited').length}
          icon={Mail}
          accentClass="bg-amber-50 text-amber-700"
        />
        <CompanyKpiCard
          title="Staff Roles"
          value={COMPANY_ROLES.length}
          icon={Shield}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
      </section>

      {/* Role & Permissions Matrix */}
      <RolePermissionsPanel
        selectedRole={selectedRole}
        onSelectRole={setSelectedRole}
        permissionsByRole={permissionsByRole}
        onTogglePermission={handleTogglePermission}
      />

      {/* Search & Filter */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff name, email, or department..."
            aria-label="Search staff"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by role"
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]"
        >
          <option value="All">All Roles</option>
          {COMPANY_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </section>

      {/* Staff List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-[#1E293B]">
            No staff members found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add a staff member or adjust your search filters.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Staff Member</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((staff) => (
                  <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-5">
                      <p className="font-extrabold text-[#1E293B]">{staff.fullName}</p>
                      <p className="text-xs text-slate-500">{staff.email}</p>
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium">
                      {staff.department || 'Operations'}
                    </td>
                    <td className="py-4 px-4 font-bold text-[#1E293B]">
                      {staff.role}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          staff.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : staff.status === 'Invited'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {staff.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStaff(staff);
                            setFormOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#F97316] hover:text-[#F97316] text-xs font-bold text-[#1E293B] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {staff.role !== 'Company Owner' && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(staff)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-xs font-bold text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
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

      <StaffFormModal
        isOpen={formOpen}
        editingStaff={editingStaff}
        existingEmails={companyStaff.map((s) => s.email || '')}
        onClose={() => {
          setFormOpen(false);
          setEditingStaff(null);
        }}
        onSave={handleSaveStaff}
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
                  This revokes their local company staff access.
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
