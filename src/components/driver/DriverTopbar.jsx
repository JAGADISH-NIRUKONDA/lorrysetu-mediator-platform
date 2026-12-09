import React from 'react';
import { Menu, Globe, User, Radio } from 'lucide-react';
import { LANGUAGES } from '../../i18n/translations';
import { DRIVER_NAV_ITEMS } from './DriverSidebar';

export const DUTY_STATUS_OPTIONS = [
  { id: 'Available', dotCls: 'bg-emerald-500', pillCls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'On Trip', dotCls: 'bg-orange-500', pillCls: 'bg-orange-50 text-[#F97316] border-orange-200' },
  { id: 'Off Duty', dotCls: 'bg-slate-400', pillCls: 'bg-slate-100 text-slate-600 border-slate-200' },
];

export default function DriverTopbar({
  activeNav,
  onOpenMobileMenu,
  currentUser,
  dutyStatus = 'On Trip',
  onDutyStatusChange,
  lang = 'en',
  onLangChange,
}) {
  const currentItem =
    DRIVER_NAV_ITEMS.find((item) => item.id === activeNav) ||
    DRIVER_NAV_ITEMS[0];

  const activeDuty =
    DUTY_STATUS_OPTIONS.find((opt) => opt.id === dutyStatus) ||
    DUTY_STATUS_OPTIONS[1];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Open driver navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[#1E293B] tracking-tight truncate">
              {currentItem.label}
            </h1>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              LorrySetu Driver Operations Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Duty Status Switcher */}
          <div className="flex items-center gap-1.5">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${activeDuty.pillCls}`}
            >
              <span className={`w-2 h-2 rounded-full ${activeDuty.dotCls}`} />
              {activeDuty.id}
            </span>
            {onDutyStatusChange && (
              <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                <Radio className="w-3.5 h-3.5 text-[#F97316] hidden md:inline" />
                <select
                  aria-label="Driver duty status"
                  value={dutyStatus}
                  onChange={(e) => onDutyStatusChange(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30 cursor-pointer"
                >
                  {DUTY_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.id}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {onLangChange && (
            <div
              className="hidden md:flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5"
              role="group"
              aria-label="Language selector"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-1" />
              {LANGUAGES.map((l) => {
                const isActive = lang === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onLangChange(l.code)}
                    className={`px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1E293B] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#1E293B]'
                    }`}
                  >
                    {l.short}
                  </button>
                );
              })}
            </div>
          )}

          {currentUser && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
              <User className="w-4 h-4 text-[#1E293B]" />
              <span className="text-xs font-bold text-[#1E293B] max-w-[130px] truncate">
                {currentUser.fullName}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
