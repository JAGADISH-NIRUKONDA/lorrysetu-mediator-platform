import React, { useRef, useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Loader2,
  AlertCircle,
  Info,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n/translations';
import { validateLoginForm } from '../utils/loginValidation';

const REMEMBER_EMAIL_KEY = 'lorrysetu_remembered_email_v1';

function loadRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export default function LoginPage({
  lang = 'en',
  onSwitchToRegister,
  onForgotPassword,
  embedded = false,
}) {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const submitLockRef = useRef(false);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  const [email, setEmail] = useState(() => loadRememberedEmail());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(loadRememberedEmail()));
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateFields = () => {
    const validation = validateLoginForm({ email, password });
    const errors = {};
    if (validation.errorKeys.email === 'authLoginEmailRequired') {
      errors.email = t(lang, 'authEmailRequired');
    } else if (validation.errorKeys.email === 'authLoginEmailInvalid') {
      errors.email = t(lang, 'authEmailInvalid');
    }
    if (validation.errorKeys.password === 'authLoginPasswordRequired') {
      errors.password = t(lang, 'authPasswordRequired');
    }
    return errors;
  };

  const persistRememberedEmail = (cleanEmail) => {
    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setAuthError('');
    if (clearSessionNotice) clearSessionNotice();
    const errors = validateFields();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.email && emailInputRef.current) {
        emailInputRef.current.focus();
      } else if (errors.password && passwordInputRef.current) {
        passwordInputRef.current.focus();
      }
      return;
    }

    setFieldErrors({});
    const cleanEmail = email.trim().toLowerCase();
    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const res = await login({ identifier: cleanEmail, password });
      if (res.ok) {
        persistRememberedEmail(cleanEmail);
        setPassword('');
      } else {
        setFieldErrors(res.fieldErrors || {});
        setAuthError(res.error || t(lang, 'authInvalidCredentials'));
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const visibleError = authError || sessionNotice;

  const formCard = (
    <div className="auth-fade-in space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1E293B]">
          {t(lang, 'authLoginHeading')}
        </h2>
        <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
          {t(lang, 'authLoginSubheading')}
        </p>
      </div>

      {visibleError && (
        <div
          role="alert"
          className="auth-fade-in p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{visibleError}</span>
        </div>
      )}

      {showForgotHelp && (
        <div
          role="status"
          className="auth-fade-in p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[#1E293B] text-xs sm:text-sm font-semibold flex items-start justify-between gap-2.5"
        >
          <div className="flex items-start gap-2">
            <Info
              className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{t(lang, 'authForgotPasswordHint')}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowForgotHelp(false)}
            className="text-xs font-extrabold text-slate-500 hover:text-[#1E293B] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-1"
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email Address */}
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            {t(lang, 'authEmail')}
          </label>
          <div className="relative">
            <Mail
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                fieldErrors.email ? 'text-red-500' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <input
              ref={emailInputRef}
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={isSubmitting}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
                if (authError) setAuthError('');
              }}
              placeholder={t(lang, 'authEmailPlaceholder')}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 text-sm font-bold text-[#1E293B] placeholder:text-slate-400 placeholder:font-medium bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 ${
                fieldErrors.email
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.email}</span>
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            {t(lang, 'authPassword')}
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
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              disabled={isSubmitting}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError('password');
                if (authError) setAuthError('');
              }}
              placeholder="••••••••"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'login-password-error' : undefined
              }
              className={`w-full pl-10 pr-11 py-3 rounded-xl border-2 text-sm font-bold text-[#1E293B] placeholder:text-slate-400 bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 ${
                fieldErrors.password
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? t(lang, 'authHidePassword')
                  : t(lang, 'authShowPassword')
              }
              aria-pressed={showPassword}
              aria-controls="login-password"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
            >
              {showPassword ? (
                <EyeOff className="w-4.5 h-4.5" aria-hidden="true" />
              ) : (
                <Eye className="w-4.5 h-4.5" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.password}</span>
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <label
            htmlFor="login-remember-me"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 cursor-pointer select-none hover:text-[#1E293B] transition-colors"
          >
            <input
              id="login-remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#F97316] accent-[#F97316] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
            />
            <span>{t(lang, 'authRememberMe')}</span>
          </label>

          <a
            href="#forgot-password"
            onClick={(e) => {
              e.preventDefault();
              if (onForgotPassword) {
                onForgotPassword();
              } else {
                setShowForgotHelp((prev) => !prev);
              }
            }}
            className="text-xs sm:text-sm font-bold text-[#F97316] hover:text-[#EA580C] underline-offset-4 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-1"
          >
            {t(lang, 'authForgotPassword')}
          </a>
        </div>

        {/* Submit / Login Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="w-full py-3.5 px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:bg-orange-400 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F97316]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{t(lang, 'btnSigningIn')}</span>
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{t(lang, 'btnSignIn')}</span>
            </>
          )}
        </button>
      </form>

      {/* Register Navigation Link */}
      <div className="pt-3 border-t border-slate-100 text-center text-xs sm:text-sm font-semibold text-slate-600">
        <span>{t(lang, 'authNoAccountPrompt')} </span>
        <a
          href="#register"
          onClick={(e) => {
            e.preventDefault();
            if (onSwitchToRegister) {
              onSwitchToRegister();
            }
          }}
          className="font-extrabold text-[#F97316] hover:text-[#EA580C] underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-1"
        >
          {t(lang, 'authRegisterLink')}
        </a>
      </div>
    </div>
  );

  if (embedded) {
    return formCard;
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

        {formCard}
      </div>
    </div>
  );
}
