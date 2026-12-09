import React from 'react';
import {
  LayoutDashboard,
  Truck,
  Users,
  Shield,
  ClipboardList,
  Layers,
  IndianRupee,
  BarChart3,
  Settings,
  LogOut,
  X,
  Building2,
} from 'lucide-react';

export const COMPANY_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'fleet', label: 'Fleet Management', icon: Truck },
  { id: 'drivers', label: 'Driver Management', icon: Users },
  { id: 'staff', label: 'Staff & Roles', icon: Shield },
  { id: 'bookings', label: 'Booking Management', icon: ClipboardList },
  { id: 'allocation', label: 'Bulk Allocation', icon: Layers },
  { id: 'earnings', label: 'Company Earnings', icon: IndianRupee },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function CompanySidebar({
  activeNav,
  onNavChange,
  currentUser,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const handleSelect = (id) => {
    onNavChange(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-200 lg:hidden ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 bg-[#1E293B] text-white flex flex-col border-r border-slate-800 shadow-xl lg:shadow-none lg:static lg:translate-x-0 transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Transport Company navigation"
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/80">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shadow-sm group-hover:bg-[#EA580C] transition-colors">
              <Building2 className="w-5 h-5 text-white" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-white">
                  LorrySetu
                </span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F97316]/20 text-orange-300 border border-[#F97316]/40">
                  Company
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium leading-tight">
                Fleet & Operations
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Operations
          </p>
          {COMPANY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#F97316] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom User & Logout */}
        <div className="p-4 border-t border-slate-700/80 space-y-3 bg-slate-900/40">
          {currentUser && (
            <div className="flex items-center gap-3 px-2">
              <div className="w-9 h-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-sm font-extrabold text-white shrink-0">
                {(currentUser.fullName || 'C').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {currentUser.fullName}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {currentUser.email || 'Transport Company'}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-red-600/90 border border-slate-700 hover:border-red-500 text-slate-200 hover:text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
