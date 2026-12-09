import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { requestPasswordReset } from '../services/authApi';
import { validateForgotPasswordInput } from '../utils/authValidation';
import { t } from '../i18n/translations';

export default function ForgotPasswordPage({
  lang = 'en',
  onBackToLogin,
  onSubmitResetRequest,
  embedded = false,
}) {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLockRef = useRef(false);
  const emailInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setErrorMessage('');
    setSuccessMessage('');

    const validation = validateForgotPasswordInput({ email });
    if (!validation.valid) {
      const msg =
        validation.normalized.email === ''
          ? t(lang, 'authLoginEmailRequired')
          : t(lang, 'authLoginEmailInvalid');
      setFieldError(msg);
      if (emailInputRef.current) {
        emailInputRef.current.focus();
      }
      return;
    }

    setFieldError('');
    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      if (typeof onSubmitResetRequest === 'function') {
        const res = await onSubmitResetRequest(validation.normalized.email);
        if (res && res.ok === false) {
          setErrorMessage(res.error || t(lang, 'authForgotError'));
        } else {
          setSuccessMessage((res && res.message) || t(lang, 'authForgotSuccess'));
        }
        return;
      }

      const res = await requestPasswordReset({ email: validation.normalized.email });
      if (!res.ok) {
        if (res.fieldErrors?.email) {
          setFieldError(res.fieldErrors.email);
        }
        setErrorMessage(res.error || t(lang, 'authForgotError'));
      } else {
        setSuccessMessage(t(lang, 'authForgotSuccess') || res.message);
      }
    } catch (err) {
      setErrorMessage((err && err.message) || t(lang, 'authForgotError'));
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const cardBody = (
    <div className="auth-fade-in space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
          <KeyRound className="w-5 h-5 text-[#F97316]" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1E293B]">
            {t(lang, 'authForgotTitle')}
          </h2>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
            {t(lang, 'authForgotSubtitle')}
          </p>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="auth-fade-in p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="auth-fade-in p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs sm:text-sm font-bold flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            {t(lang, 'authEmail')}
          </label>
          <div className="relative">
            <Mail
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                fieldError ? 'text-red-500' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <input
              ref={emailInputRef}
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              disabled={isSubmitting}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError('');
                if (errorMessage) setErrorMessage('');
              }}
              placeholder={t(lang, 'authEmailPlaceholder')}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'forgot-email-error' : undefined}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 text-sm font-bold text-[#1E293B] bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 ${
                fieldError
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
              }`}
            />
          </div>
          {fieldError && (
            <p
              id="forgot-email-error"
              className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldError}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="w-full py-3.5 px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-65 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm hover:shadow-md transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F97316]"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>
            {isSubmitting ? t(lang, 'btnSendingResetLink') : t(lang, 'btnSendResetLink')}
          </span>
        </button>
      </form>

      {onBackToLogin && (
        <div className="pt-3 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#1E293B] hover:text-[#F97316] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(lang, 'btnBackToLogin')}</span>
          </button>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return cardBody;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shadow-sm">
              <Truck className="w-5 h-5 text-white" strokeWidth={2.4} />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#1E293B]">
                {t(lang, 'brandName')}
              </span>
              <p className="text-xs font-medium text-slate-500">
                {t(lang, 'brandTagline')}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-[#16A34A] text-white">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            200-Pt
          </span>
        </div>

        {cardBody}
      </div>
    </div>
  );
}
