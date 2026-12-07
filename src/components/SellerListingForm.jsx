import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Camera,
  FileText,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  BRANDS,
  WHEEL_TYPES,
  BODY_TYPES,
  LOCATIONS,
  MOCK_RC_DATABASE,
} from '../data/mockData';
import { t } from '../i18n/translations';

const DEFAULT_FORM = {
  regNumber: '',
  ownerName: '',
  phone: '',
  location: 'Vijayawada',
  brand: 'Tata',
  model: 'Signa 3518.T',
  year: 2022,
  wheelType: '12-Wheeler',
  bodyType: 'Open Body',
  odometerKm: 120000,
  tyreLife: 80,
  expectedPriceLakhs: 28.0,
  photos: { front: false, side: false, tyres: false },
  docs: { rc: false, insurance: false },
};

export default function SellerListingForm({
  lang,
  currentUser,
  onSubmitPendingLorry,
  onViewMyListings,
}) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => ({
    ...DEFAULT_FORM,
    ownerName: currentUser?.fullName || '',
    phone: currentUser?.phone || '',
  }));
  const [rcFetched, setRcFetched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAutoFetchRC = () => {
    const cleanRC = form.regNumber.replace(/\s+/g, '').toUpperCase();
    const matched = MOCK_RC_DATABASE[cleanRC];
    if (matched) {
      setForm((prev) => ({
        ...prev,
        ...matched,
        regNumber: form.regNumber.toUpperCase(),
      }));
    } else {
      // Deterministic realistic fallback for any Indian state code entered
      const statePrefix = cleanRC.slice(0, 2);
      const city =
        statePrefix === 'TS'
          ? 'Hyderabad'
          : statePrefix === 'TN'
          ? 'Chennai'
          : 'Vijayawada';
      setForm((prev) => ({
        ...prev,
        regNumber: form.regNumber.trim()
          ? form.regNumber.toUpperCase()
          : 'AP 16 TC 4829',
        ownerName: prev.ownerName || 'Venkateswara Freight Lines',
        brand: 'Ashok Leyland',
        model: 'AVTR 3520',
        year: 2022,
        wheelType: '12-Wheeler',
        bodyType: 'Open Body',
        location: city,
        odometerKm: 134000,
      }));
    }
    setRcFetched(true);
    setTimeout(() => setRcFetched(false), 3000);
  };

  const handleAttachSamples = () => {
    setForm((prev) => ({
      ...prev,
      photos: { front: true, side: true, tyres: true },
      docs: { rc: true, insurance: true },
    }));
  };

  const toggleUploadSlot = (group, key) => {
    setForm((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: !prev[group][key] },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitPendingLorry({
      sellerId: currentUser?.id,
      sellerUsername: currentUser?.username,
      regNumber: form.regNumber || 'AP 16 NEW 1024',
      ownerName: form.ownerName || currentUser?.fullName || 'Verified Fleet Owner',
      phone: form.phone || currentUser?.phone || '+91 98480 00000',
      brand: form.brand,
      model: form.model,
      year: Number(form.year),
      wheelType: form.wheelType,
      bodyType: form.bodyType,
      odometerKm: Number(form.odometerKm),
      tyreLife: Number(form.tyreLife),
      location: form.location,
      expectedPriceLakhs: Number(form.expectedPriceLakhs),
      docsAttached: form.docs.rc && form.docs.insurance,
    });
    setSubmitted(true);
  };

  const handleResetForm = () => {
    setForm({
      ...DEFAULT_FORM,
      ownerName: currentUser?.fullName || '',
      phone: currentUser?.phone || '',
    });
    setStep(1);
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9 text-[#16A34A]" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#1E293B]">
          {t(lang, 'sellerSuccessTitle')}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
          {t(lang, 'sellerSuccessDesc')}
        </p>

        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm font-bold text-[#1E293B] inline-block">
          {form.brand} {form.model} ({form.wheelType}) • ₹{form.expectedPriceLakhs}{' '}
          {t(lang, 'lakhsSuffix')}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onViewMyListings}
            className="px-5 py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm shadow-sm cursor-pointer"
          >
            {t(lang, 'tabMyListedLorries')}
          </button>
          <button
            type="button"
            onClick={handleResetForm}
            className="px-5 py-3 rounded-xl border-2 border-[#1E293B] text-[#1E293B] hover:bg-slate-100 font-extrabold text-sm cursor-pointer"
          >
            {t(lang, 'listAnotherBtn')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1E293B] text-white rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {t(lang, 'sellerHeroTitle')}
        </h1>
        <p className="mt-1.5 text-sm text-slate-300">{t(lang, 'sellerHeroSub')}</p>

        {/* 3-Step Progress Bar */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
          {[
            { num: 1, title: t(lang, 'step1Title') },
            { num: 2, title: t(lang, 'step2Title') },
            { num: 3, title: t(lang, 'step3Title') },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#F97316] border-[#F97316] text-white'
                    : done
                    ? 'bg-[#16A34A]/20 border-[#16A34A] text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                    active
                      ? 'bg-white text-[#F97316]'
                      : done
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {done ? '✓' : s.num}
                </span>
                <span className="text-xs font-bold truncate">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-6"
      >
        {step === 1 && (
          <div className="space-y-5">
            {/* RC Number + Auto-Fetch Button */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'regNumberLabel')}
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={form.regNumber}
                  onChange={(e) => updateField('regNumber', e.target.value)}
                  placeholder="e.g. AP 16 TC 4829"
                  className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-base font-extrabold uppercase tracking-wider text-[#1E293B]"
                />
                <button
                  type="button"
                  onClick={handleAutoFetchRC}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white font-bold text-sm shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-[#F97316]" />
                  <span>{t(lang, 'autoFetchRc')}</span>
                </button>
              </div>

              {/* Quick sample RC chips */}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-semibold">Try sample RC:</span>
                {['AP 16 TC 4829', 'TS 07 UA 9120', 'TN 18 BK 3314'].map((rc) => (
                  <button
                    key={rc}
                    type="button"
                    onClick={() => updateField('regNumber', rc)}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                  >
                    {rc}
                  </button>
                ))}
              </div>

              {rcFetched && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 border border-green-200 text-[#16A34A] text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t(lang, 'rcFetchedSuccess')}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'ownerNameLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={form.ownerName}
                  onChange={(e) => updateField('ownerName', e.target.value)}
                  placeholder="e.g. Balaji Transport Corp"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'sellerPhoneLabel')}
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98480 44321"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'yardCityLabel')}
              </label>
              <select
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold bg-white"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm cursor-pointer"
              >
                <span>{t(lang, 'btnNext')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'brandLabel')}
                </label>
                <select
                  value={form.brand}
                  onChange={(e) => updateField('brand', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold bg-white"
                >
                  {BRANDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'modelLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={form.model}
                  onChange={(e) => updateField('model', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'wheelConfigLabel')}
                </label>
                <select
                  value={form.wheelType}
                  onChange={(e) => updateField('wheelType', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold bg-white"
                >
                  {WHEEL_TYPES.filter((w) => w.includes('Wheeler')).map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'bodyTypeLabel')}
                </label>
                <select
                  value={form.bodyType}
                  onChange={(e) => updateField('bodyType', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold bg-white"
                >
                  {BODY_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'yearLabel')}
                </label>
                <input
                  type="number"
                  min={2010}
                  max={2026}
                  value={form.year}
                  onChange={(e) => updateField('year', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'odometerLabel')}
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={form.odometerKm}
                  onChange={(e) => updateField('odometerKm', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  <span>{t(lang, 'tyrePercentLabel')}</span>
                  <span className="text-[#16A34A] text-sm">{form.tyreLife}%</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={100}
                  step={5}
                  value={form.tyreLife}
                  onChange={(e) => updateField('tyreLife', Number(e.target.value))}
                  className="w-full lorry-slider"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {t(lang, 'expectedPriceLabel')}
                </label>
                <input
                  type="number"
                  step="0.25"
                  min={5}
                  value={form.expectedPriceLakhs}
                  onChange={(e) => updateField('expectedPriceLakhs', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#F97316] text-base font-extrabold text-[#1E293B]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t(lang, 'btnBack')}</span>
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm cursor-pointer"
              >
                <span>{t(lang, 'btnNext')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#F97316]" />
                <span>{t(lang, 'uploadPhotosTitle')}</span>
              </h3>
              <button
                type="button"
                onClick={handleAttachSamples}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#1E293B] cursor-pointer"
              >
                {t(lang, 'useSampleFiles')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'front', label: 'Front Cabin View' },
                { key: 'side', label: 'Full Side & Body' },
                { key: 'tyres', label: 'Tyres & Rear Axle' },
              ].map((slot) => {
                const uploaded = form.photos[slot.key];
                return (
                  <button
                    key={slot.key}
                    type="button"
                    onClick={() => toggleUploadSlot('photos', slot.key)}
                    className={`p-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 text-center transition-all cursor-pointer ${
                      uploaded
                        ? 'bg-green-50 border-[#16A34A] text-[#16A34A]'
                        : 'bg-[#F8FAFC] border-slate-300 text-slate-600 hover:border-[#1E293B]'
                    }`}
                  >
                    {uploaded ? (
                      <CheckCircle2 className="w-6 h-6 text-[#16A34A]" />
                    ) : (
                      <Upload className="w-6 h-6 text-slate-400" />
                    )}
                    <span className="text-xs font-extrabold">{slot.label}</span>
                    <span className="text-[11px] font-semibold">
                      {uploaded ? 'Photo Attached ✓' : 'Tap to Upload'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <h3 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-[#16A34A]" />
                <span>{t(lang, 'uploadDocsTitle')}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: 'rc', label: 'Smart RC Copy (Front & Back)' },
                  { key: 'insurance', label: 'Valid Insurance & Fitness (FC)' },
                ].map((doc) => {
                  const uploaded = form.docs[doc.key];
                  return (
                    <button
                      key={doc.key}
                      type="button"
                      onClick={() => toggleUploadSlot('docs', doc.key)}
                      className={`p-4 rounded-xl border-2 border-dashed flex items-center gap-3 text-left transition-all cursor-pointer ${
                        uploaded
                          ? 'bg-green-50 border-[#16A34A] text-[#16A34A]'
                          : 'bg-[#F8FAFC] border-slate-300 text-slate-600 hover:border-[#1E293B]'
                      }`}
                    >
                      {uploaded ? (
                        <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0" />
                      ) : (
                        <FileText className="w-6 h-6 text-slate-400 shrink-0" />
                      )}
                      <div>
                        <div className="text-xs font-extrabold">{doc.label}</div>
                        <div className="text-[11px] font-semibold">
                          {uploaded ? 'Document Verified & Attached ✓' : 'Tap to Upload PDF/JPG'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t(lang, 'btnBack')}</span>
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white font-extrabold text-sm shadow-sm cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>{t(lang, 'btnSubmitLorry')}</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
