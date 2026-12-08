import React, { useEffect } from 'react';
import { CheckCircle2, X, ArrowRight } from 'lucide-react';

export default function LoadConfirmationModal({
  isOpen,
  submittedLoad,
  onClose,
  onViewLoads,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !submittedLoad) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="load-confirm-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close confirmation dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center space-y-3 pt-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3
            id="load-confirm-title"
            className="text-xl font-extrabold text-[#1E293B]"
          >
            Load Posted Successfully!
          </h3>
          <p className="text-sm text-slate-600">
            Your load <strong className="text-[#1E293B]">{submittedLoad.id}</strong>{' '}
            ({submittedLoad.pickupLocation} → {submittedLoad.deliveryLocation}) has
            been queued with the Mediator Desk.
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Material:</span>
            <span className="font-bold text-[#1E293B]">{submittedLoad.material}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Weight:</span>
            <span className="font-bold text-[#1E293B]">{submittedLoad.weight}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Status:</span>
            <span className="font-bold text-amber-700">{submittedLoad.status}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onViewLoads}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-[#1E293B] text-sm font-bold transition-colors cursor-pointer"
          >
            Post Another
          </button>
        </div>
      </div>
    </div>
  );
}
