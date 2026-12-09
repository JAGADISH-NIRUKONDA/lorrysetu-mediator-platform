import React from 'react';
import {
  Truck,
  ShieldCheck,
  ClipboardCheck,
  Globe,
  LogOut,
  ShoppingBag,
  Tag,
  User,
  Calculator,
  Search,
  Building2,
  UserCheck,
} from 'lucide-react';
import { LANGUAGES, t } from '../i18n/translations';
import { getDashboardRole } from '../utils/authValidation';

export default function Header({
  currentUser,
  onLogout,
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  pendingCount,
  negotiationCount,
  buyerActivityCount,
  sellerListingsCount,
}) {
  const rawRole = currentUser?.role || 'customer';
  const role = currentUser?.dashboardRole || getDashboardRole(rawRole);

  const roleLabels = {
    buyer: t(lang, 'roleBuyer'),
    seller: t(lang, 'roleSeller'),
    customer: t(lang, 'roleCustomer'),
    mediator: t(lang, 'roleMediator'),
    truck_owner: t(lang, 'roleTruckOwner'),
    driver: t(lang, 'roleDriver'),
    transport_company: t(lang, 'roleTransportCompany'),
  };

  const roleMeta = {
    buyer: {
      label: roleLabels[rawRole] || t(lang, 'roleCustomer'),
      cls: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
      icon: ShoppingBag,
    },
    seller: {
      label: roleLabels[rawRole] || t(lang, 'roleTruckOwner'),
      cls: 'bg-[#F97316]/25 text-orange-200 border-[#F97316]/50',
      icon:
        rawRole === 'transport_company'
          ? Building2
          : rawRole === 'driver'
          ? UserCheck
          : Tag,
    },
    mediator: {
      label: roleLabels[rawRole] || t(lang, 'roleMediator'),
      cls: 'bg-[#16A34A]/25 text-emerald-200 border-[#16A34A]/50',
      icon: ClipboardCheck,
    },
  }[role];

  const RoleIcon = roleMeta.icon;

  const tabsByRole = {
    buyer: [
      { id: 'marketplace', label: t(lang, 'tabBrowseLorries') },
      {
        id: 'buyer_activity',
        label: t(lang, 'tabMyOffersVisits'),
        badge: buyerActivityCount,
      },
      {
        id: 'fare_calculator',
        label: 'Fare Calculator',
        icon: Calculator,
      },
      {
        id: 'search_filter_preview',
        label: 'Search & Filter',
        icon: Search,
      },
    ],
    seller: [
      {
        id: 'seller_listings',
        label: t(lang, 'tabMyListedLorries'),
        badge: sellerListingsCount,
      },
      { id: 'sell', label: t(lang, 'tabListNewLorry') },
      {
        id: 'fare_calculator',
        label: 'Fare Calculator',
        icon: Calculator,
      },
      {
        id: 'search_filter_preview',
        label: 'Search & Filter',
        icon: Search,
      },
    ],
    mediator: [
      {
        id: 'admin',
        label: t(lang, 'tabMediatorControl'),
        badge: pendingCount + negotiationCount,
        icon: ClipboardCheck,
      },
      { id: 'marketplace', label: t(lang, 'tabLiveMarketplaceReadOnly') },
      {
        id: 'fare_calculator',
        label: 'Fare Calculator',
        icon: Calculator,
      },
      {
        id: 'search_filter_preview',
        label: 'Search & Filter',
        icon: Search,
      },
    ],
  };

  const tabs = tabsByRole[role] || tabsByRole.buyer;
  const defaultTab = tabs[0].id;

  return (
    <header className="sticky top-0 z-40 bg-[#1E293B] text-white shadow-md border-b border-slate-700/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Utility & Brand Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onTabChange(defaultTab)}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-xl bg-[#F97316] flex items-center justify-center shadow-sm group-hover:bg-[#EA580C] transition-colors">
              <Truck className="w-6 h-6 text-white" strokeWidth={2.4} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {t(lang, 'brandName')}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#16A34A] text-white">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  200-Pt
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium leading-tight">
                {t(lang, 'brandTagline')}
              </p>
            </div>
          </button>

          {/* Right Controls: User Badge + Multi-language Toggle + Logout */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 ml-auto">
            {/* Logged-in User & Role Badge */}
            {currentUser && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700">
                <User className="w-4 h-4 text-slate-300 shrink-0 hidden sm:block" />
                <span className="text-xs sm:text-sm font-bold text-white max-w-[140px] sm:max-w-[190px] truncate">
                  {currentUser.fullName}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-extrabold uppercase tracking-wider ${roleMeta.cls}`}
                >
                  <RoleIcon className="w-3 h-3" />
                  <span>{roleMeta.label}</span>
                </span>
              </div>
            )}

            {/* Language Switcher */}
            <div
              className="flex items-center bg-slate-800 border border-slate-600 rounded-lg p-1"
              role="group"
              aria-label="Language selector"
            >
              <Globe className="w-4 h-4 text-slate-300 ml-1.5 mr-1 hidden sm:block" />
              {LANGUAGES.map((l) => {
                const isActive = lang === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onLangChange(l.code)}
                    className={`px-2.5 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#1E293B] shadow-sm'
                        : 'text-slate-200 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {l.short}
                  </button>
                );
              })}
            </div>

            {/* Account Settings Button */}
            <button
              type="button"
              onClick={() => onTabChange('account_settings')}
              data-testid="header-account-settings-btn"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                activeTab === 'account_settings'
                  ? 'bg-[#F97316] border-[#F97316] text-white'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t(lang, 'navAccountSettings')}</span>
            </button>

            {/* Logout Button */}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-red-600/90 border border-slate-600 hover:border-red-500 text-slate-100 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t(lang, 'btnLogout')}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Role-Based Navigation Tabs Bar */}
        <nav className="flex items-center gap-1 sm:gap-2 border-t border-slate-700/80 pt-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-3 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-[#F97316] text-white bg-slate-800/70 rounded-t-lg'
                    : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-t-lg'
                }`}
              >
                {TabIcon && <TabIcon className="w-4 h-4" />}
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-extrabold rounded-full bg-[#F97316] text-white">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
