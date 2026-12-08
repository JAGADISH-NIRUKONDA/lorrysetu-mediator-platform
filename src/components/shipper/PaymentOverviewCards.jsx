import React from 'react';
import { IndianRupee, CheckCircle2, Clock, RotateCcw, Receipt } from 'lucide-react';
import { formatINR } from '../../utils/finance';

export default function PaymentOverviewCards({
  totalFreight = 0,
  paidAmount = 0,
  pendingAmount = 0,
  refundedAmount = 0,
  transactionCount = 0,
}) {
  const cards = [
    {
      label: 'Total Freight',
      value: formatINR(totalFreight),
      sub: `${transactionCount} transaction${transactionCount === 1 ? '' : 's'}`,
      icon: IndianRupee,
      accent: 'bg-[#1E293B]/10 text-[#1E293B]',
    },
    {
      label: 'Paid Amount',
      value: formatINR(paidAmount),
      sub: 'Settled payments',
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Pending Amount',
      value: formatINR(pendingAmount),
      sub: 'Awaiting settlement',
      icon: Clock,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Refunded Amount',
      value: formatINR(refundedAmount),
      sub: 'Processed refunds',
      icon: RotateCcw,
      accent: 'bg-sky-50 text-sky-700',
    },
  ];

  return (
    <section
      aria-label="Payment summary"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {c.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#1E293B]">
                  {c.value}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="mt-2 text-xs font-medium text-slate-500 flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5 text-slate-400" />
              <span>{c.sub}</span>
            </p>
          </div>
        );
      })}
    </section>
  );
}
