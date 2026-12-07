import React, { useState } from 'react';
import { X, CalendarCheck, MapPin } from 'lucide-react';
import { t } from '../i18n/translations';

export default function YardVisitModal({
  truck,
  lang,
  currentUser,
  onClose,
  onConfirmYardVisit,
}) {
  const [date, setDate] = useState('2026-12-09');
  const [slot, setSlot] = useState('10:00 AM - 12:00 PM');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    if (onConfirmYardVisit) {
      onConfirmYardVisit({
        truck,
        date,
        slot,
        phone: phone.trim(),
      });
    }
    setConfirmed(true);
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
            <h3 className="text-lg font-extrabold">{t(lang, 'yardModalTitle')}</h3>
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

        {confirmed ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 flex items-center justify-center">
              <CalendarCheck className="w-8 h-8 text-[#16A34A]" />
            </div>
            <p className="text-sm font-bold text-[#1E293B]">{t(lang, 'yardSuccessMsg')}</p>
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-slate-700">
              {truck.yardName} • {date} ({slot})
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
          <form onSubmit={handleConfirm} className="p-5 space-y-4">
            <p className="text-xs sm:text-sm text-slate-600">{t(lang, 'yardModalDesc')}</p>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-start gap-2 text-xs font-bold text-[#1E293B]">
              <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
              <span>{truck.yardName}</span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'visitDate')}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'visitSlot')}
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold bg-white"
              >
                <option>10:00 AM - 12:00 PM</option>
                <option>12:00 PM - 02:30 PM</option>
                <option>03:00 PM - 05:30 PM</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t(lang, 'yourPhone')}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98480 55443"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-semibold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm shadow-sm cursor-pointer"
            >
              {t(lang, 'confirmYardVisit')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
