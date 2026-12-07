import React from 'react';
import { Truck, ShieldCheck, PlusCircle, ClipboardCheck, Globe } from 'lucide-react';
import { LANGUAGES, t } from '../i18n/translations';

export default function Header({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  pendingCount,
  negotiationCount,
}) {
  return (
    <header className="sticky top-0 z-40 bg-[#1E293B] text-white shadow-md border-b border-slate-700/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Utility & Brand Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onTabChange('marketplace')}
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

          {/* Right Controls: Multi-language Toggle + List Your Lorry CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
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

            {/* Primary Safety Orange CTA */}
            <button
              type="button"
              onClick={() => onTabChange('sell')}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.99] text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>{t(lang, 'ctaListLorry')}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-1 sm:gap-2 border-t border-slate-700/80 pt-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onTabChange('marketplace')}
            className={`px-4 py-2.5 text-sm font-bold border-b-3 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'marketplace'
                ? 'border-[#F97316] text-white bg-slate-800/70 rounded-t-lg'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-t-lg'
            }`}
          >
            {t(lang, 'navMarketplace')}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('sell')}
            className={`px-4 py-2.5 text-sm font-bold border-b-3 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'sell'
                ? 'border-[#F97316] text-white bg-slate-800/70 rounded-t-lg'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-t-lg'
            }`}
          >
            {t(lang, 'navSell')}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('admin')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold border-b-3 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'admin'
                ? 'border-[#F97316] text-white bg-slate-800/70 rounded-t-lg'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40 rounded-t-lg'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>{t(lang, 'navAdmin')}</span>
            {(pendingCount > 0 || negotiationCount > 0) && (
              <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-extrabold rounded-full bg-[#F97316] text-white">
                {pendingCount + negotiationCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
