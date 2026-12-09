import React from 'react';
import { Menu, Bell, Globe, PlusCircle, User } from 'lucide-react';
import { LANGUAGES } from '../../i18n/translations';
import { SHIPPER_NAV_ITEMS } from './ShipperSidebar';

export default function ShipperTopbar({
  activeNav,
  onNavChange,
  onOpenMobileMenu,
  currentUser,
  lang,
  onLangChange,
}) {
  const currentItem =
    SHIPPER_NAV_ITEMS.find((item) => item.id === activeNav) ||
    SHIPPER_NAV_ITEMS[0];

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
              LorrySetu Shipper Workspace
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {activeNav !== 'post_load' && (
            <button
              type="button"
              onClick={() => onNavChange('post_load')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post Load</span>
            </button>
          )}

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

          <button
            type="button"
            onClick={() => onNavChange('notifications')}
            className="relative p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-[#1E293B] hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F97316]" />
          </button>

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
