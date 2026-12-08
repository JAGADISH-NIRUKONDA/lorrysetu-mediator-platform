import React, { useEffect } from 'react';
import { X, Receipt, Info } from 'lucide-react';
import PaymentStatusBadge from './PaymentStatusBadge';
import { formatINR } from '../../utils/finance';

export default function PaymentDetailsModal({ transaction, onClose }) {
  useEffect(() => {
    if (!transaction) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-details-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <h3
              id="payment-details-title"
              className="text-lg font-extrabold tracking-tight truncate"
            >
              Transaction {transaction.id}
            </h3>
            <PaymentStatusBadge status={transaction.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close payment details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Amount
            </span>
            <span className="text-xl font-extrabold text-[#1E293B]">
              {formatINR(transaction.amount)}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Associated Booking</span>
              <span className="font-bold text-[#1E293B]">{transaction.bookingId}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Payment Date</span>
              <span className="font-bold text-[#1E293B]">{transaction.date}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Payment Method</span>
              <span className="font-bold text-[#1E293B]">
                {transaction.method || 'Not specified'}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Receipt Reference</span>
              <span className="font-bold text-[#1E293B]">
                {transaction.receiptRef || 'Unavailable'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600">
            <Info className="w-4 h-4 text-[#1E293B] shrink-0 mt-0.5" />
            <span>
              Online payment gateway processing is not enabled in this demo.
              Official GST receipts are issued by the Mediator Desk upon settlement.
            </span>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-3">
          {transaction.receiptRef ? (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-[#1E293B] cursor-pointer"
            >
              <Receipt className="w-4 h-4 text-[#F97316]" />
              <span>Print Receipt Summary</span>
            </button>
          ) : (
            <span className="text-xs font-medium text-slate-400">
              Receipt unavailable
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
