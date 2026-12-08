import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useMediator } from '../context/MediatorContext';

const VARIANT_STYLES = {
  success: {
    border: 'border-l-4 border-[#16A34A]',
    icon: CheckCircle2,
    iconCls: 'text-[#16A34A]',
  },
  error: {
    border: 'border-l-4 border-red-500',
    icon: AlertCircle,
    iconCls: 'text-red-400',
  },
  info: {
    border: 'border-l-4 border-[#F97316]',
    icon: Info,
    iconCls: 'text-[#F97316]',
  },
};

export default function ToastNotification() {
  const { toast, dismissToast } = useMediator();

  if (!toast || !toast.message) {
    return null;
  }

  const meta = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.success;
  const Icon = meta.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto bg-[#1E293B] text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 ${meta.border} flex items-start gap-3`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${meta.iconCls}`} />
      <p className="text-sm font-bold leading-snug flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={dismissToast}
        className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
