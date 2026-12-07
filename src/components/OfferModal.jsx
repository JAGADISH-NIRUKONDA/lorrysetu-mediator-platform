import React, { useState } from 'react';
import { X, CheckCircle2, IndianRupee } from 'lucide-react';
import { t } from '../i18n/translations';

export default function OfferModal({
  truck,
  lang,
  currentUser,
  onClose,
  onSubmitOffer,
}) {
  const [buyerName, setBuyerName] = useState(currentUser?.fullName || '');
  const [buyerPhone, setBuyerPhone] = useState(currentUser?.phone || '');
  const [offerLakhs, setOfferLakhs] = useState(
    Math.max(1, Number((truck.askingPriceLakhs - 1.0).toFixed(2)))
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim() || !offerLakhs) return;
    onSubmitOffer({
      truck,
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      offerPriceLakhs: Number(offerLakhs),
    });
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#1E293B] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold">{t(lang, 'offerModalTitle')}</h3>
            <p className="text-xs text-slate-300">{truck.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A]" />
            </div>
            <h4 className="text-xl font-extrabold text-[#1E293B]">
              {t(lang, 'offerSuccessTitle')}
            </h4>
            <p className="text-sm text-slate-600">{t(lang, 'offerSuccessMsg')}</p>
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm font-bold text-[#1E293B]">
              Offer Logged: ₹{Number(offerLakhs).toFixed(2)} Lakhs
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-[#1E293B] text-white font-bold text-sm hover:bg-slate-800 cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              {t(lang, 'offerModalDesc')}
            </p>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-sm">
              <span className="font-bold text-amber-900">{t(lang, 'askingPrice')}:</span>
              <span className="font-extrabold text-[#1E293B]">
                ₹{truck.askingPriceLakhs} {t(lang, 'lakhsSuffix')}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'offerAmountLabel')}
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  required
                  value={offerLakhs}
                  onChange={(e) => setOfferLakhs(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#F97316] focus:outline-none text-base font-extrabold text-[#1E293B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'yourName')}
              </label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g. Sri Lakshmi Transports"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'yourPhone')}
              </label>
              <input
                type="tel"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="+91 98480 12345"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-semibold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
            >
              {t(lang, 'submitOffer')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
