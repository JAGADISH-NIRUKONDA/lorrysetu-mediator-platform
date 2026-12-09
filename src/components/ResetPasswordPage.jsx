import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { resetPassword } from '../services/authApi';
import { validateResetPasswordInput } from '../utils/authValidation';
import { getPasswordChecks } from '../utils/registerValidation';
import { readResetTokenParam } from '../utils/protectedRoutes';
import { t } from '../i18n/translations';

export default function ResetPasswordPage({
  lang = 'en',
  initialToken = '',
  onBackToLogin,
  onRequestNewReset,
  embedded = false,
}) {
  const resolvedToken = useMemo(() => {
    if (initialToken && String(initialToken).trim()) {
      return String(initialToken).trim();
    }
    if (typeof window !== 'undefined') {
      return readResetTokenParam(window.location.search);
    }
    return '';
  }, [initialToken]);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLockRef = useRef(false);
  const passwordInputRef = useRef(null);
  const confirmInputRef = useRef(null);

  const passwordChecks = useMemo(() => getPasswordChecks(password), [password]);
  const passwordRequirements = [
    { key: 'pwdReqLength', met: passwordChecks.minLength },
    { key: 'pwdReqUpper', met: passwordChecks.hasUppercase },
    { key: 'pwdReqLower', met: passwordChecks.hasLowercase },
    { key: 'pwdReqNumber', met: passwordChecks.hasNumber },
    { key: 'pwdReqSpecial', met: passwordChecks.hasSpecialChar },
  ];

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setErrorMessage('');
    setSuccessMessage('');

    const validation = validateResetPasswordInput({
      token: resolvedToken,
      password,
      confirmPassword,
    });

    if (!validation.valid) {
      const mappedErrors = { ...validation.errors };
      if (!password) {
        mappedErrors.password = t(lang, 'errPasswordRequired');
      } else if (!passwordChecks.minLength) {
        mappedErrors.password = t(lang, 'errPasswordMin');
      } else if (!passwordChecks.allMet) {
        mappedErrors.password = t(lang, 'errPasswordComplexity');
      }

      if (!confirmPassword) {
        mappedErrors.confirmPassword = t(lang, 'errConfirmRequired');
      } else if (password !== confirmPassword) {
        mappedErrors.confirmPassword = t(lang, 'errConfirmMismatch');
      }

      if (mappedErrors.token) {
        setErrorMessage(t(lang, 'authResetTokenMissing'));
      }
      setFieldErrors(mappedErrors);

      if (mappedErrors.password && passwordInputRef.current) {
        passwordInputRef.current.focus();
      } else if (mappedErrors.confirmPassword && confirmInputRef.current) {
        confirmInputRef.current.focus();
      }
      return;
    }

    setFieldErrors({});
    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const res = await resetPassword({
        token: validation.normalized.token,
        password,
        confirmPassword,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors || {});
        setErrorMessage(res.error || t(lang, 'authResetTokenMissing'));
      } else {
        setPassword('');
        setConfirmPassword('');
        setSuccessMessage(t(lang, 'authResetSuccess') || res.message);
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const hasToken = Boolean(resolvedToken);

  const cardBody = (
    <div className="auth-fade-in space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1E293B]">
          {t(lang, 'authResetTitle')}
        </h2>
        <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
          {t(lang, 'authResetSubtitle')}
        </p>
      </div>

      {!hasToken && !successMessage && (
        <div
          role="alert"
          className="auth-fade-in p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold space-y-2"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t(lang, 'authResetTokenMissing')}</span>
          </div>
          {onRequestNewReset && (
            <button
              type="button"
              onClick={onRequestNewReset}
              className="text-xs font-extrabold text-[#F97316] hover:text-[#EA580C] underline underline-offset-4 cursor-pointer"
            >
              {t(lang, 'authRequestNewResetLink')}
            </button>
          )}
        </div>
      )}

      {errorMessage && hasToken && (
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
            htmlFor="reset-password"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            {t(lang, 'authNewPassword')}
          </label>
          <div className="relative">
            <Lock
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                fieldErrors.password ? 'text-red-500' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <input
              ref={passwordInputRef}
              id="reset-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              disabled={isSubmitting || !hasToken || Boolean(successMessage)}
              value={password}
              onChange={(e) => {
                const nextVal = e.target.value;
                setPassword(nextVal);
                clearFieldError('password');
                if (confirmPassword && nextVal === confirmPassword) {
                  clearFieldError('confirmPassword');
                }
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="Min 8 chars, uppercase, number, symbol"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'reset-password-error' : 'reset-password-hints'
              }
              className={`w-full pl-10 pr-11 py-3 rounded-xl border-2 text-sm font-bold text-[#1E293B] bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 ${
                fieldErrors.password
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword ? 'Hide new password' : 'Show new password'
              }
              aria-pressed={showPassword}
              aria-controls="reset-password"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-[#1E293B] hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#F97316] transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p
              id="reset-password-error"
              className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.password}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reset-confirm-password"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            {t(lang, 'authConfirmNewPassword')}
          </label>
          <div className="relative">
            <Lock
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                fieldErrors.confirmPassword ? 'text-red-500' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <input
              ref={confirmInputRef}
              id="reset-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              disabled={isSubmitting || !hasToken || Boolean(successMessage)}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearFieldError('confirmPassword');
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="Re-enter new password"
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword ? 'reset-confirm-password-error' : undefined
              }
              className={`w-full pl-10 pr-11 py-3 rounded-xl border-2 text-sm font-bold text-[#1E293B] bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 ${
                fieldErrors.confirmPassword
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-label={
                showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'
              }
              aria-pressed={showConfirmPassword}
              aria-controls="reset-confirm-password"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-[#1E293B] hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#F97316] transition-colors cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p
              id="reset-confirm-password-error"
              className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.confirmPassword}</span>
            </p>
          )}
        </div>

        {/* Live Password Strength Checklist */}
        <div
          id="reset-password-hints"
          className="flex flex-wrap gap-1.5"
          aria-live="polite"
        >
          {passwordRequirements.map((req) => (
            <span
              key={req.key}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors ${
                req.met
                  ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              {req.met && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
              <span>{t(lang, req.key)}</span>
            </span>
          ))}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !hasToken || Boolean(successMessage)}
          aria-busy={isSubmitting}
          className="w-full py-3.5 px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-65 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm hover:shadow-md transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F97316]"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>
            {isSubmitting ? t(lang, 'btnResettingPassword') : t(lang, 'btnResetPassword')}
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
