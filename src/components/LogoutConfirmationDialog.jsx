import React, { useEffect, useRef, useState } from 'react';
import { Loader2, LogOut, X } from 'lucide-react';
import { t } from '../i18n/translations';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])';

export default function LogoutConfirmationDialog({
  isOpen = false,
  lang = 'en',
  currentUser = null,
  isSubmitting = false,
  onCancel,
  onConfirm,
}) {
  const [localSubmitting, setLocalSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const isMountedRef = useRef(true);
  const wasOpenRef = useRef(false);
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);
  const previousActiveRef = useRef(null);

  const busy = Boolean(isSubmitting || localSubmitting);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (!wasOpenRef.current) {
        previousActiveRef.current =
          typeof document !== 'undefined' ? document.activeElement : null;
        submittingRef.current = false;
        setLocalSubmitting(false);
      }
      wasOpenRef.current = true;
      cancelBtnRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      submittingRef.current = false;
      setLocalSubmitting(false);
      const prev = previousActiveRef.current;
      previousActiveRef.current = null;
      if (prev && typeof prev.focus === 'function' && prev.isConnected !== false) {
        prev.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (!busy) {
          e.preventDefault();
          onCancel?.();
        }
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) {
          e.preventDefault();
          dialogRef.current.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (!dialogRef.current.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, busy, onCancel]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !busy) {
      onCancel?.();
    }
  };

  const handleCancelClick = () => {
    if (busy) return;
    onCancel?.();
  };

  const handleConfirmClick = async () => {
    if (submittingRef.current || isSubmitting) return;
    submittingRef.current = true;
    setLocalSubmitting(true);

    try {
      await onConfirm?.();
    } finally {
      submittingRef.current = false;
      if (isMountedRef.current) {
        setLocalSubmitting(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 dialog-backdrop-in"
      onClick={handleBackdropClick}
      data-testid="logout-confirmation-backdrop"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-message"
        tabIndex={-1}
        data-testid="logout-confirmation-dialog"
        className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden dialog-panel-in focus:outline-none"
      >
        <div className="bg-[#1E293B] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#F97316]/20 border border-[#F97316]/40 text-[#F97316] flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2
              id="logout-dialog-title"
              className="text-base sm:text-lg font-extrabold tracking-tight truncate leading-snug"
            >
              {t(lang, 'logoutDialogTitle')}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCancelClick}
            disabled={busy}
            aria-label={t(lang, 'btnCloseDialog')}
            data-testid="logout-dialog-close-btn"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <p
              id="logout-dialog-message"
              className="text-base font-bold text-[#1E293B] leading-relaxed"
            >
              {t(lang, 'logoutDialogMessage')}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t(lang, 'logoutDialogSubtext')}
            </p>
            {currentUser?.fullName && (
              <div className="mt-2 rounded-xl bg-[#F8FAFC] border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600">
                <span className="text-[#1E293B] font-bold">{currentUser.fullName}</span>
                {currentUser.email ? ` • ${currentUser.email}` : ''}
              </div>
            )}
          </div>

          <div className="pt-1 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={handleCancelClick}
              disabled={busy}
              data-testid="logout-dialog-cancel-btn"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-[#1E293B] text-sm font-bold transition-colors cursor-pointer"
            >
              {t(lang, 'btnCancel')}
            </button>

            <button
              type="button"
              onClick={handleConfirmClick}
              disabled={busy}
              data-testid="logout-dialog-confirm-btn"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-70 disabled:cursor-not-allowed text-white text-sm font-extrabold shadow-xs transition-colors cursor-pointer"
            >
              {busy && (
                <Loader2
                  className="w-4 h-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              <span>
                {busy ? t(lang, 'btnLoggingOut') : t(lang, 'btnConfirmLogout')}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
