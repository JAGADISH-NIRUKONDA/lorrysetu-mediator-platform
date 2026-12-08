import React from 'react';
import { Eye, CreditCard, Calendar } from 'lucide-react';
import PaymentStatusBadge from './PaymentStatusBadge';
import { formatINR } from '../../utils/finance';

export default function TransactionHistory({
  transactions = [],
  onSelectTransaction,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Transaction ID</th>
              <th className="py-3.5 px-4">Booking / Trip</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Method</th>
              <th className="py-3.5 px-4">Description</th>
              <th className="py-3.5 px-4">Amount</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-4 px-5 font-extrabold text-[#1E293B] whitespace-nowrap">
                  {tx.id}
                </td>
                <td className="py-4 px-4 whitespace-nowrap">
                  <p className="font-bold text-[#1E293B]">{tx.bookingId}</p>
                  {tx.tripId && (
                    <p className="text-xs text-slate-500">Trip: {tx.tripId}</p>
                  )}
                </td>
                <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                  {tx.date}
                </td>
                <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                  {tx.method || 'Not specified'}
                </td>
                <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                  {tx.description}
                </td>
                <td className="py-4 px-4 font-extrabold text-[#1E293B] whitespace-nowrap">
                  {formatINR(tx.amount)}
                </td>
                <td className="py-4 px-4 whitespace-nowrap">
                  <PaymentStatusBadge status={tx.status} />
                </td>
                <td className="py-4 px-5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden divide-y divide-slate-100">
        {transactions.map((tx) => (
          <div key={tx.id} className="p-4 sm:p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-[#1E293B]">{tx.id}</p>
                <p className="text-xs text-slate-500">
                  Booking {tx.bookingId}
                  {tx.tripId ? ` • Trip ${tx.tripId}` : ''}
                </p>
              </div>
              <PaymentStatusBadge status={tx.status} />
            </div>

            <p className="text-xs font-medium text-slate-600">{tx.description}</p>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {tx.date}
              </span>
              <span className="inline-flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                {tx.method || 'Not specified'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-base font-extrabold text-[#1E293B]">
                {formatINR(tx.amount)}
              </span>
              <button
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Details</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
