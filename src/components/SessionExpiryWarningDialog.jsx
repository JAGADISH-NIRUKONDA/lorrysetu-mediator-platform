import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Info,
  Loader2,
  LogIn,
  LogOut,
  X,
} from 'lucide-react';
import { formatSessionCountdown } from '../utils/jwtSession';
import { t } from '../i18n/translations';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])';

export default function SessionExpiryWarningDialog({
  isOpen = false,
  remainingMs = 0,
  lang = 'en',
  isChecking = false,
  errorMessage = '',
  onContinue,
  onSignInAgain,
  onLogout,
  onDismiss,
}) {
  const [localBusy, setLocalBusy] = useState(false);
  const busyRef = useRef(false);
  const isMountedRef = useRef(true);
  const wasOpenRef = useRef(false);
  const dialogRef = useRef(null);
  const continueBtnRef = useRef(null);
  const previousActiveRef = useRef(null);

  const busy = Boolean(isChecking || localBusy);
  const countdownText = formatSessionCountdown(remainingMs);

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
        busyRef.current = false;
        setLocalBusy(false);
        continueBtnRef.current?.focus();
      }
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      busyRef.current = false;
      setLocalBusy(false);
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
          onDismiss?.();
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
  }, [isOpen, busy, onDismiss]);

  if (!isOpen) return null;

  const runGuardedAction = async (fn) => {
    if (busyRef.current || isChecking) return;
    busyRef.current = true;
    setLocalBusy(true);
    try {
      await fn?.();
    } finally {
      busyRef.current = false;
      if (isMountedRef.current) {
        setLocalBusy(false);
      }
    }
  };

  const handleDismiss = () => {
    if (busy) return;
    onDismiss?.();
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !busy) {
      onDismiss?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 dialog-backdrop-in"
      onClick={handleBackdropClick}
      data-testid="session-expiry-backdrop"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-expiry-title"
        aria-describedby="session-expiry-message"
        tabIndex={-1}
        data-testid="session-expiry-dialog"
        className="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden dialog-panel-in focus:outline-none"
      >
        {/* Header */}
        <div className="bg-[#1E293B] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#F97316]/20 border border-[#F97316]/40 text-[#F97316] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2
              id="session-expiry-title"
              className="text-base sm:text-lg font-extrabold tracking-tight truncate leading-snug"
            >
              {t(lang, 'sessionExpiryTitle')}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            disabled={busy}
            aria-label={t(lang, 'btnCloseDialog')}
            data-testid="session-expiry-close-btn"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
            <span className="text-xs sm:text-sm font-bold text-amber-900">
              {t(lang, 'sessionTimeRemaining')}
            </span>
            <span
              data-testid="session-expiry-countdown"
              className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-white border border-amber-300 font-mono text-base font-extrabold text-[#1E293B] shadow-2xs"
            >
              {countdownText}
            </span>
          </div>

          <p
            id="session-expiry-message"
            className="text-sm sm:text-base font-bold text-[#1E293B] leading-relaxed"
          >
            {t(lang, 'sessionExpiryMessage')}
          </p>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 px-3.5 py-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <Info className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t(lang, 'sessionNoRefreshNote')}</span>
          </div>

          {errorMessage && (
            <div
              role="alert"
              data-testid="session-expiry-error"
              className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-red-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDismiss}
                disabled={busy}
                data-testid="session-expiry-dismiss-btn"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-600 hover:text-[#1E293B] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                {t(lang, 'btnDismissWarning')}
              </button>

              {typeof onSignInAgain === 'function' && (
                <button
                  type="button"
                  onClick={() => runGuardedAction(onSignInAgain)}
                  disabled={busy}
                  data-testid="session-expiry-relogin-btn"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 disabled:opacity-50 text-[#1E293B] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(lang, 'btnSignInAgain')}</span>
                </button>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => runGuardedAction(onLogout)}
                disabled={busy}
                data-testid="session-expiry-logout-btn"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-700 text-sm font-bold transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{t(lang, 'btnLogout')}</span>
              </button>

              <button
                ref={continueBtnRef}
                type="button"
                onClick={() => runGuardedAction(onContinue)}
                disabled={busy}
                data-testid="session-expiry-continue-btn"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-70 disabled:cursor-not-allowed text-white text-sm font-extrabold shadow-xs transition-colors cursor-pointer"
              >
                {busy && (
                  <Loader2
                    className="w-4 h-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {busy ? t(lang, 'btnCheckingSession') : t(lang, 'btnContinueSession')}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
