import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck, FileCheck, BadgePercent, RotateCcw, Truck } from 'lucide-react';
import { BRANDS, WHEEL_TYPES, LOCATIONS } from '../data/mockData';
import { t } from '../i18n/translations';
import LorryCard from './LorryCard';

export default function Marketplace({
  trucks,
  lang,
  onViewReport,
  onMakeOffer,
  readOnly = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [selectedWheel, setSelectedWheel] = useState('ALL');
  const [selectedPrice, setSelectedPrice] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState('ALL');

  const filteredTrucks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trucks.filter((truck) => {
      if (q) {
        const hay = `${truck.title} ${truck.brand} ${truck.location} ${truck.regNumber} ${truck.bodyType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedBrand !== 'ALL' && truck.brand !== selectedBrand) {
        return false;
      }
      if (selectedWheel !== 'ALL') {
        const matchesWheelOrBody =
          truck.wheelType === selectedWheel || truck.bodyType === selectedWheel;
        if (!matchesWheelOrBody) return false;
      }
      if (selectedLocation !== 'ALL' && truck.location !== selectedLocation) {
        return false;
      }
      if (selectedPrice === 'UNDER_25' && truck.askingPriceLakhs >= 25) return false;
      if (
        selectedPrice === '25_TO_35' &&
        (truck.askingPriceLakhs < 25 || truck.askingPriceLakhs > 35)
      ) {
        return false;
      }
      if (selectedPrice === 'ABOVE_35' && truck.askingPriceLakhs <= 35) return false;

      return true;
    });
  }, [trucks, searchQuery, selectedBrand, selectedWheel, selectedPrice, selectedLocation]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBrand !== 'ALL' ||
    selectedWheel !== 'ALL' ||
    selectedPrice !== 'ALL' ||
    selectedLocation !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedBrand('ALL');
    setSelectedWheel('ALL');
    setSelectedPrice('ALL');
    setSelectedLocation('ALL');
  };

  return (
    <div className="space-y-6">
      {readOnly && (
        <div className="bg-amber-50 border-2 border-amber-300 text-amber-950 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold">
          {t(lang, 'readOnlyBanner')}
        </div>
      )}

      {/* High-Contrast Trust Banner */}
      <section className="bg-[#1E293B] text-white rounded-2xl p-5 sm:p-7 shadow-sm border border-slate-700">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {t(lang, 'heroHeadline')}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
              {t(lang, 'heroSubhead')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
            <div className="flex items-center gap-2.5 bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2.5">
              <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-white">
                {t(lang, 'statVerified')}
              </span>
            </div>
            <div className="flex items-center gap-2.5 bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2.5">
              <FileCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-white">
                {t(lang, 'statClearNoc')}
              </span>
            </div>
            <div className="flex items-center gap-2.5 bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2.5">
              <BadgePercent className="w-5 h-5 text-[#F97316] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-white">
                {t(lang, 'statCommission')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm sm:text-base font-medium text-[#1E293B] bg-[#F8FAFC]"
          />
        </div>

        {/* 4-Column Filter Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Brand */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t(lang, 'filterBrand')}
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] bg-white text-sm font-bold text-[#1E293B] cursor-pointer"
            >
              <option value="ALL">{t(lang, 'filterAllBrands')}</option>
              {BRANDS.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          {/* Axle / Wheel Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t(lang, 'filterWheelType')}
            </label>
            <select
              value={selectedWheel}
              onChange={(e) => setSelectedWheel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] bg-white text-sm font-bold text-[#1E293B] cursor-pointer"
            >
              <option value="ALL">{t(lang, 'filterAllWheels')}</option>
              {WHEEL_TYPES.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t(lang, 'filterPrice')}
            </label>
            <select
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] bg-white text-sm font-bold text-[#1E293B] cursor-pointer"
            >
              <option value="ALL">{t(lang, 'filterAllPrices')}</option>
              <option value="UNDER_25">{t(lang, 'priceUnder25')}</option>
              <option value="25_TO_35">{t(lang, 'price25to35')}</option>
              <option value="ABOVE_35">{t(lang, 'priceAbove35')}</option>
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t(lang, 'filterLocation')}
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] bg-white text-sm font-bold text-[#1E293B] cursor-pointer"
            >
              <option value="ALL">{t(lang, 'filterAllLocations')}</option>
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Count + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="text-sm font-bold text-slate-600">
            {t(lang, 'showingResults', { count: filteredTrucks.length })}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#F97316] bg-orange-50 hover:bg-orange-100 border border-orange-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t(lang, 'clearFilters')}</span>
            </button>
          )}
        </div>
      </section>

      {/* Listings Grid or Empty State */}
      {filteredTrucks.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrucks.map((truck) => (
            <LorryCard
              key={truck.id}
              truck={truck}
              lang={lang}
              onViewReport={onViewReport}
              onMakeOffer={onMakeOffer}
              readOnly={readOnly}
            />
          ))}
        </section>
      ) : (
        <section className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-10 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 flex items-center justify-center mb-3">
            <Truck className="w-7 h-7 text-slate-500" />
          </div>
          <h3 className="text-lg font-extrabold text-[#1E293B]">
            {t(lang, 'noResultsTitle')}
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            {t(lang, 'noResultsDesc')}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E293B] text-white font-bold text-sm hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t(lang, 'clearFilters')}</span>
          </button>
        </section>
      )}
    </div>
  );
}
