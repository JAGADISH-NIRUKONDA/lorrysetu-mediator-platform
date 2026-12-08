import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'How do I post a new load?',
    a: 'Open "Post Load" from the Shipper sidebar or topbar, enter your pickup/delivery locations, material, weight, schedule, and expected freight budget, then submit.',
  },
  {
    q: 'How does lorry matching and booking confirmation work?',
    a: 'Once your load is posted, the LorrySetu Mediator Desk reviews your requirement and coordinates with verified lorry owners to confirm a vehicle.',
  },
  {
    q: 'How can I track my shipment?',
    a: 'Go to "Shipments" in the sidebar to view confirmed bookings and their latest verified milestone updates.',
  },
  {
    q: 'Where can I view payments and receipts?',
    a: 'Open "Payments" to see your freight summary and transaction history. Official GST receipts are issued by the Mediator Desk upon settlement.',
  },
  {
    q: 'Can I cancel a posted load or booking?',
    a: 'Loads in Draft, Open, Pending, or Matched status can be cancelled from "My Loads". Loads already In Transit or Delivered cannot be cancelled.',
  },
  {
    q: 'How do I contact a mediator?',
    a: 'Submit a support request using the form on this page with your optional load or booking reference.',
  },
];

export default function SupportFAQ() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[#F97316]/10 text-[#F97316] flex items-center justify-center shrink-0">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Frequently Asked Questions
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Quick answers about loads, bookings, tracking, and payments
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="py-3">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-3 text-left text-sm font-bold text-[#1E293B] hover:text-[#F97316] transition-colors cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180 text-[#F97316]' : 'text-slate-400'
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
