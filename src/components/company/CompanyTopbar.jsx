import React, { useState } from 'react';
import { Menu, Bell, Globe, User, LogOut, ChevronDown } from 'lucide-react';
import { LANGUAGES } from '../../i18n/translations';
import { COMPANY_NAV_ITEMS } from './CompanySidebar';

export default function CompanyTopbar({
  activeNav,
  onOpenMobileMenu,
  currentUser,
  onLogout,
  lang,
  onLangChange,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const currentItem =
    COMPANY_NAV_ITEMS.find((item) => item.id === activeNav) ||
    COMPANY_NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[#1E293B] tracking-tight truncate">
              {currentItem.label}
            </h1>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              Transport Company Operations Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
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

          {/* Notifications */}
          <button
            type="button"
            className="relative p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#1E293B] hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="Company notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Profile Menu */}
          {currentUser && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 border border-slate-200 transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-[#1E293B]" />
                <span className="hidden sm:inline text-xs font-bold text-[#1E293B] max-w-[130px] truncate">
                  {currentUser.fullName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-slate-200 shadow-lg py-2 z-40">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-extrabold text-[#1E293B] truncate">
                      {currentUser.fullName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {currentUser.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
