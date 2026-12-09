import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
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

function getStrengthMeta(score) {
  if (score <= 0) {
    return {
      labelKey: 'pwdStrengthEmpty',
      barClass: 'w-0 bg-slate-200',
      badgeClass: 'bg-slate-100 text-slate-500 border-slate-200',
    };
  }
  if (score <= 2) {
    return {
      labelKey: 'pwdStrengthWeak',
      barClass: 'w-1/4 bg-red-500',
      badgeClass: 'bg-red-50 text-red-700 border-red-200',
    };
  }
  if (score === 3) {
    return {
      labelKey: 'pwdStrengthFair',
      barClass: 'w-2/4 bg-amber-500',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }
  if (score === 4) {
    return {
      labelKey: 'pwdStrengthGood',
      barClass: 'w-3/4 bg-[#F97316]',
      badgeClass: 'bg-orange-50 text-[#F97316] border-orange-200',
    };
  }
  return {
    labelKey: 'pwdStrengthStrong',
    barClass: 'w-full bg-[#16A34A]',
    badgeClass: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  };
}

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
  const strengthScore = passwordRequirements.filter((r) => r.met).length;
  const strengthMeta = getStrengthMeta(strengthScore);
  const passwordsMatch =
    Boolean(password) &&
    Boolean(confirmPassword) &&
    password === confirmPassword;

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
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
          <KeyRound className="w-5 h-5 text-[#F97316]" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1E293B]">
            {t(lang, 'authResetTitle')}
          </h2>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
            {t(lang, 'authResetSubtitle')}
          </p>
        </div>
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
              className="text-xs font-extrabold text-[#F97316] hover:text-[#EA580C] underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-1"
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
              placeholder={t(lang, 'pwdPlaceholderNew')}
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
                showPassword
                  ? t(lang, 'authHideNewPassword')
                  : t(lang, 'authShowNewPassword')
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

        {/* Live Password Strength Indicator & Requirements */}
        <div
          id="reset-password-hints"
          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="text-slate-600">{t(lang, 'pwdStrengthLabel')}</span>
            <span
              data-testid="reset-password-strength-label"
              className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${strengthMeta.badgeClass}`}
            >
              {t(lang, strengthMeta.labelKey)}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={t(lang, 'pwdStrengthLabel')}
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={strengthScore}
            className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${strengthMeta.barClass}`}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {passwordRequirements.map((req) => (
              <span
                key={req.key}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors ${
                  req.met
                    ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]'
                    : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                {req.met && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                <span>{t(lang, req.key)}</span>
              </span>
            ))}
          </div>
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
              placeholder={t(lang, 'pwdPlaceholderConfirm')}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword ? 'reset-confirm-password-error' : undefined
              }
              className={`w-full pl-10 pr-11 py-3 rounded-xl border-2 text-sm font-bold text-[#1E293B] bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 ${
                fieldErrors.confirmPassword
                  ? 'border-red-400 focus:border-red-500'
                  : passwordsMatch
                    ? 'border-emerald-400 focus:border-emerald-500'
                    : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-label={
                showConfirmPassword
                  ? t(lang, 'authHideConfirmPassword')
                  : t(lang, 'authShowConfirmPassword')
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
          {fieldErrors.confirmPassword ? (
            <p
              id="reset-confirm-password-error"
              className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.confirmPassword}</span>
            </p>
          ) : (
            passwordsMatch && (
              <p className="mt-1.5 text-xs font-bold text-[#16A34A] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(lang, 'pwdMatchSuccess')}</span>
              </p>
            )
          )}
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
            className={`inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-xl px-4 py-2 ${
              successMessage
                ? 'w-full bg-[#1E293B] hover:bg-slate-800 text-white shadow-sm'
                : 'text-[#1E293B] hover:text-[#F97316]'
            }`}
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
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-6 sm:py-8 sm:px-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shadow-sm shrink-0">
              <Truck className="w-5 h-5 text-white" strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <span className="text-lg font-extrabold tracking-tight text-[#1E293B]">
                {t(lang, 'brandName')}
              </span>
              <p className="text-xs font-medium text-slate-500 truncate">
                {t(lang, 'brandTagline')}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-[#16A34A] text-white shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            200-Pt
          </span>
        </div>

        {cardBody}
      </div>
    </div>
  );
}
