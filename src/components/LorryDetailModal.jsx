import React, { useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Wrench,
  Cog,
  Shield,
  CircleDot,
  MapPin,
  Calendar,
  Gauge,
  Calculator,
  PhoneCall,
  MessageCircle,
  CalendarCheck,
  IndianRupee,
} from 'lucide-react';
import { calculateEMI, formatINR, formatIndianNumber } from '../utils/finance';
import { t } from '../i18n/translations';

export default function LorryDetailModal({
  truck,
  lang,
  onClose,
  onMakeOffer,
  onBookYardVisit,
  readOnly = false,
}) {
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [tenureMonths, setTenureMonths] = useState(48);
  const [interestRate, setInterestRate] = useState(11.5);
  const [contactToast, setContactToast] = useState('');

  const downPaymentLakhs = useMemo(
    () => (truck.askingPriceLakhs * downPaymentPercent) / 100,
    [truck.askingPriceLakhs, downPaymentPercent]
  );

  const emi = useMemo(
    () =>
      calculateEMI(
        truck.askingPriceLakhs,
        downPaymentLakhs,
        tenureMonths,
        interestRate
      ),
    [truck.askingPriceLakhs, downPaymentLakhs, tenureMonths, interestRate]
  );

  const { inspection } = truck;

  const legalChecks = [
    { key: 'docRc', ok: inspection.docs.rcVerified },
    { key: 'docNoc', ok: inspection.docs.nocClear },
    { key: 'docInsurance', ok: inspection.docs.insuranceValid },
    { key: 'docFc', ok: inspection.docs.fcValid },
    { key: 'docChallans', ok: inspection.docs.zeroChallans },
  ];

  const tyreAxles = [
    { label: t(lang, 'axleFront'), value: inspection.tyreBreakdown.front },
    { label: t(lang, 'axleMiddle'), value: inspection.tyreBreakdown.middle },
    { label: t(lang, 'axleRear'), value: inspection.tyreBreakdown.rear },
  ];

  const handleMediatorAction = (channel) => {
    if (channel === 'call') {
      setContactToast('Dialing Mediator Desk: +91 98480 20200 (Toll-Free Yard Support)');
    } else {
      setContactToast('Opening WhatsApp chat with Mediator Desk (+91 98480 20200)...');
    }
    setTimeout(() => setContactToast(''), 3500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#F8FAFC] w-full max-w-4xl max-h-[95vh] sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-300">
        {/* Modal Header */}
        <div className="bg-[#1E293B] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-6 h-6 text-[#16A34A] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {t(lang, 'inspectionTitle')}
              </p>
              <h2 className="text-base sm:text-lg font-extrabold truncate">
                {truck.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-1">
          {/* Top Overview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 relative aspect-[16/10] md:aspect-auto bg-slate-100">
              <img
                src={truck.image}
                alt={truck.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16A34A] text-white text-xs font-extrabold shadow">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>✓ {t(lang, 'badgeVerified')}</span>
              </div>
            </div>

            <div className="md:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-bold">
                    {truck.regNumber} • {truck.fuelType}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 border border-green-200 text-[#16A34A] text-xs font-extrabold">
                    {t(lang, 'overallScore')}: {inspection.overallScore}
                  </span>
                </div>

                <h3 className="mt-2 text-xl sm:text-2xl font-extrabold text-[#1E293B]">
                  {truck.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">
                  {truck.yardName}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-slate-500 font-semibold flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Year
                  </div>
                  <div className="font-extrabold text-sm text-[#1E293B] mt-0.5">
                    {truck.year}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-slate-500 font-semibold flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5" /> {t(lang, 'odometer')}
                  </div>
                  <div className="font-extrabold text-sm text-[#1E293B] mt-0.5">
                    {formatIndianNumber(truck.odometerKm)} km
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-slate-500 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#F97316]" /> {t(lang, 'location')}
                  </div>
                  <div className="font-extrabold text-sm text-[#1E293B] mt-0.5">
                    {truck.location}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-amber-900 font-semibold">
                    {t(lang, 'askingPrice')}
                  </div>
                  <div className="font-extrabold text-base text-[#1E293B] mt-0.5">
                    ₹{truck.askingPriceLakhs} L
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 200-Point Inspection Scorecard + Tyre Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Mechanical Scorecard */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-[#F97316]" />
                  <span>{t(lang, 'inspectionTitle')}</span>
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>{t(lang, 'engineHealth')}</span>
                    <Cog className="w-4 h-4 text-[#1E293B]" />
                  </div>
                  <div className="mt-1.5 text-2xl font-extrabold text-[#16A34A]">
                    {inspection.engineScore}/10
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-[#16A34A] rounded-full"
                      style={{ width: `${inspection.engineScore * 10}%` }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>{t(lang, 'gearboxHealth')}</span>
                    <Cog className="w-4 h-4 text-[#1E293B]" />
                  </div>
                  <div className="mt-1.5 text-2xl font-extrabold text-[#16A34A]">
                    {inspection.gearboxScore}/10
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-[#16A34A] rounded-full"
                      style={{ width: `${inspection.gearboxScore * 10}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Chassis Condition */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#16A34A]" />
                  <span>{t(lang, 'chassisCondition')}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#1E293B]">
                  {inspection.chassisCondition}
                </p>
              </div>

              {/* Tyre Life % Breakdown */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#1E293B] flex items-center gap-1.5">
                    <CircleDot className="w-4 h-4 text-[#F97316]" />
                    {t(lang, 'tyreBreakdown')}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Avg: {truck.tyreLife}%
                  </span>
                </div>

                {tyreAxles.map((axle) => (
                  <div key={axle.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>{axle.label}</span>
                      <span className="text-[#1E293B]">{axle.value}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          axle.value >= 80
                            ? 'bg-[#16A34A]'
                            : axle.value >= 65
                            ? 'bg-[#F97316]'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${axle.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Legal & Document Verification Checklist */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h4 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-5 h-5 text-[#16A34A]" />
                  <span>{t(lang, 'legalChecklistTitle')}</span>
                </h4>

                <ul className="space-y-2.5">
                  {legalChecks.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200"
                    >
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                        <span className="text-sm font-bold text-[#1E293B]">
                          {t(lang, item.key)}
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-green-100 text-[#16A34A]">
                        {t(lang, 'verifiedTag')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-semibold flex flex-wrap items-center justify-between gap-2">
                <span>Inspector: {inspection.inspectorName}</span>
                <span>Date: {inspection.inspectedDate}</span>
              </div>
            </div>
          </div>

          {/* Built-in Commercial Vehicle EMI Calculator */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h4 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#F97316]" />
                <span>{t(lang, 'emiTitle')}</span>
              </h4>
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                {t(lang, 'askingPrice')}: ₹{truck.askingPriceLakhs} {t(lang, 'lakhsSuffix')}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Sliders */}
              <div className="lg:col-span-7 space-y-5">
                {/* Down Payment Slider */}
                <div>
                  <div className="flex items-center justify-between text-sm font-bold mb-2">
                    <span className="text-slate-700">
                      {t(lang, 'emiDownPayment')} ({downPaymentPercent}%)
                    </span>
                    <span className="text-[#1E293B]">
                      {formatINR(downPaymentLakhs * 100000)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={50}
                    step={5}
                    value={downPaymentPercent}
                    onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                    className="w-full lorry-slider"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-1">
                    <span>10%</span>
                    <span>30%</span>
                    <span>50%</span>
                  </div>
                </div>

                {/* Tenure Slider */}
                <div>
                  <div className="flex items-center justify-between text-sm font-bold mb-2">
                    <span className="text-slate-700">{t(lang, 'emiTenure')}</span>
                    <span className="text-[#1E293B]">
                      {tenureMonths} {t(lang, 'emiMonths')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={72}
                    step={6}
                    value={tenureMonths}
                    onChange={(e) => setTenureMonths(Number(e.target.value))}
                    className="w-full lorry-slider"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-1">
                    <span>12 mo</span>
                    <span>36 mo</span>
                    <span>60 mo</span>
                    <span>72 mo</span>
                  </div>
                </div>

                {/* Interest Rate Slider */}
                <div>
                  <div className="flex items-center justify-between text-sm font-bold mb-2">
                    <span className="text-slate-700">{t(lang, 'emiRate')}</span>
                    <span className="text-[#1E293B]">{interestRate.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={8.5}
                    max={16.5}
                    step={0.5}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full lorry-slider"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-1">
                    <span>8.5%</span>
                    <span>12.5%</span>
                    <span>16.5%</span>
                  </div>
                </div>
              </div>

              {/* EMI Output Box */}
              <div className="lg:col-span-5 bg-[#1E293B] text-white rounded-2xl p-5 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {t(lang, 'emiMonthlyLabel')}
                  </p>
                  <p className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#F97316] flex items-center gap-1">
                    <IndianRupee className="w-7 h-7" />
                    <span>{formatINR(emi.monthlyEMI).replace('₹', '')}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700 text-xs">
                  <div>
                    <p className="text-slate-400 font-semibold">
                      {t(lang, 'emiPrincipalLabel')}
                    </p>
                    <p className="text-sm font-extrabold text-white mt-0.5">
                      {formatINR(emi.principal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">
                      {t(lang, 'emiTotalInterestLabel')}
                    </p>
                    <p className="text-sm font-extrabold text-white mt-0.5">
                      {formatINR(emi.totalInterest)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {contactToast && (
            <div className="p-3 rounded-xl bg-emerald-600 text-white text-sm font-bold text-center shadow">
              {contactToast}
            </div>
          )}
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="bg-white border-t-2 border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          {!readOnly ? (
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <button
                type="button"
                onClick={() => onBookYardVisit(truck)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-[#1E293B] text-[#1E293B] hover:bg-slate-100 font-extrabold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4 shrink-0" />
                <span>{t(lang, 'btnBookYard')}</span>
              </button>

              <button
                type="button"
                onClick={() => onMakeOffer(truck)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
              >
                <span>{t(lang, 'btnMakeOffer')}</span>
              </button>
            </div>
          ) : (
            <span className="text-xs font-extrabold text-slate-600">
              {t(lang, 'readOnlyBanner')}
            </span>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleMediatorAction('call')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 text-[#F97316]" />
              <span>{t(lang, 'btnCallMediator')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleMediatorAction('whatsapp')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t(lang, 'btnWhatsApp')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
