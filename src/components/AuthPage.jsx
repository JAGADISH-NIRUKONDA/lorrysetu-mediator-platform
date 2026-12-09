import React, { useEffect, useRef, useState } from 'react';
import {
  Truck,
  ShieldCheck,
  Globe,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShoppingBag,
  Tag,
  ClipboardCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Building2,
  UserCheck,
  Mail,
  Lock,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, t } from '../i18n/translations';
import {
  validateLoginInput,
  validateRegistrationInput,
} from '../utils/authValidation';
import ForgotPasswordPage from './ForgotPasswordPage';
import ResetPasswordPage from './ResetPasswordPage';

const REMEMBER_EMAIL_KEY = 'lorrysetu_remembered_email_v1';

function loadRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

const ROLE_OPTIONS = [
  { id: 'customer', labelKey: 'roleCustomer', icon: ShoppingBag },
  { id: 'mediator', labelKey: 'roleMediator', icon: ClipboardCheck },
  { id: 'truck_owner', labelKey: 'roleTruckOwner', icon: Tag },
  { id: 'driver', labelKey: 'roleDriver', icon: UserCheck },
  { id: 'transport_company', labelKey: 'roleTransportCompany', icon: Building2 },
];

export default function AuthPage({
  lang,
  onLangChange,
  initialMode = 'login',
  resetToken = '',
  onModeChange,
  onForgotPassword,
}) {
  const {
    login,
    loginDemo,
    signup,
    demoUsers,
    sessionNotice,
    clearSessionNotice,
  } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Login form state
  const [identifier, setIdentifier] = useState(() => loadRememberedEmail());
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(loadRememberedEmail()));
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  // Registration form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState('customer');

  // Shared submission feedback state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const submitLockRef = useRef(false);
  const loginIdentifierRef = useRef(null);
  const loginPasswordRef = useRef(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessMessage('');
    setFieldErrors({});
    setShowForgotHelp(false);
    if (clearSessionNotice) clearSessionNotice();
    if (onModeChange) onModeChange(nextMode);
  };

  const persistRememberedIdentifier = (value) => {
    try {
      if (rememberMe && value) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, value);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setErrorMessage('');
    setSuccessMessage('');
    if (clearSessionNotice) clearSessionNotice();

    const validation = validateLoginInput({ identifier, password });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setErrorMessage(Object.values(validation.errors)[0] || '');
      if (validation.errors.identifier && loginIdentifierRef.current) {
        loginIdentifierRef.current.focus();
      } else if (validation.errors.password && loginPasswordRef.current) {
        loginPasswordRef.current.focus();
      }
      return;
    }

    setFieldErrors({});
    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const res = await login({
        identifier: validation.normalizedIdentifier,
        password,
      });
      if (!res.ok) {
        setFieldErrors(res.fieldErrors || {});
        setErrorMessage(res.error || t(lang, 'authInvalidCredentials'));
      } else {
        persistRememberedIdentifier(validation.normalizedIdentifier);
        setPassword('');
        setSuccessMessage(res.message || 'Signed in successfully.');
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setErrorMessage('');
    setSuccessMessage('');
    if (clearSessionNotice) clearSessionNotice();

    const validation = validateRegistrationInput({
      fullName,
      email,
      mobile,
      password: signupPassword,
      confirmPassword,
      role,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setErrorMessage(Object.values(validation.errors)[0] || '');
      return;
    }

    setFieldErrors({});
    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const res = await signup({
        fullName: validation.normalized.fullName,
        email: validation.normalized.email,
        mobile: validation.normalized.mobile,
        password: signupPassword,
        confirmPassword,
        role: validation.normalized.role,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors || {});
        setErrorMessage(res.error || t(lang, 'authDuplicateUser'));
      } else {
        // Clear sensitive form inputs (never retain plain-text passwords)
        setFullName('');
        setEmail('');
        setMobile('');
        setSignupPassword('');
        setConfirmPassword('');
        setFieldErrors({});
        setIdentifier(validation.normalized.email);
        setPassword('');
        if (!res.token) {
          switchMode('login');
        }
        setSuccessMessage(
          res.message ||
            t(lang, 'authRegisterSuccess') ||
            'Registration successful! Welcome to LorrySetu.'
        );
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoRole) => {
    if (submitLockRef.current || isSubmitting) return;

    setErrorMessage('');
    setSuccessMessage('');
    setFieldErrors({});
    if (clearSessionNotice) clearSessionNotice();

    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const res = await loginDemo(demoRole);
      if (!res.ok) {
        setErrorMessage(res.error || t(lang, 'authInvalidCredentials'));
      } else {
        setSuccessMessage(res.message || 'Signed in successfully.');
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const configuredDemos = [
    {
      role: 'customer',
      titleKey: 'demoBuyerBtn',
      icon: ShoppingBag,
      accent: 'border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#1E293B]',
      badge: 'bg-[#1E293B] text-white',
    },
    {
      role: 'truck_owner',
      titleKey: 'demoSellerBtn',
      icon: Tag,
      accent: 'border-orange-200 bg-orange-50 hover:bg-orange-100 text-[#1E293B]',
      badge: 'bg-[#F97316] text-white',
    },
    {
      role: 'mediator',
      titleKey: 'demoMediatorBtn',
      icon: ClipboardCheck,
      accent: 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#1E293B]',
      badge: 'bg-[#16A34A] text-white',
    },
  ]
    .map((meta) => {
      const user = demoUsers.find((u) => u.role === meta.role);
      if (!user || !user.email || !user.password) return null;
      return {
        ...meta,
        displayName: user.fullName,
        creds: `${user.email} • +91 ${user.mobile}`,
      };
    })
    .filter(Boolean);

  const visibleError = errorMessage || sessionNotice;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#1E293B] text-white border-b border-slate-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shadow-sm">
              <Truck className="w-6 h-6 text-white" strokeWidth={2.4} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight">
                  {t(lang, 'brandName')}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#16A34A] text-white">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  200-Pt
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                {t(lang, 'brandTagline')}
              </p>
            </div>
          </div>

          <div
            className="flex items-center bg-slate-800 border border-slate-600 rounded-lg p-1"
            role="group"
            aria-label="Language selector"
          >
            <Globe className="w-4 h-4 text-slate-300 ml-1.5 mr-1 hidden sm:block" />
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => onLangChange(l.code)}
                className={`px-2.5 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  lang === l.code
                    ? 'bg-white text-[#1E293B] shadow-sm'
                    : 'text-slate-200 hover:text-white hover:bg-slate-700'
                }`}
              >
                {l.short}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Auth Grid */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start shipper-animate-in">
        {/* Left: Platform Value + Optional Env-Configured Demo Logins */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#1E293B] text-white rounded-2xl p-6 sm:p-7 shadow-sm border border-slate-700">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16A34A] text-white text-xs font-extrabold uppercase tracking-wider mb-3">
              <ShieldCheck className="w-4 h-4" />
              {t(lang, 'statVerified')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {t(lang, 'authHeroTitle')}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
              {t(lang, 'authHeroSub')}
            </p>
          </div>

          {configuredDemos.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#1E293B]">
                  {t(lang, 'demoLoginTitle')}
                </h2>
                <span className="text-xs font-bold text-[#F97316]">
                  {t(lang, 'demoInstantBadge')}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-semibold">
                {t(lang, 'demoLoginSub')}
              </p>

              <div className="space-y-2.5 pt-1">
                {configuredDemos.map((demo) => {
                  const Icon = demo.icon;
                  return (
                    <button
                      key={demo.role}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleDemoLogin(demo.role)}
                      className={`w-full p-3.5 rounded-xl border-2 flex items-center justify-between gap-3 text-left transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${demo.accent}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${demo.badge}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[#1E293B]">
                            {t(lang, demo.titleKey)}
                          </div>
                          <div className="text-xs font-semibold text-slate-600 truncate">
                            {demo.creds}
                          </div>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-extrabold text-[#1E293B] shrink-0">
                        {t(lang, 'btnSignIn')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Login / Registration Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Toggle Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 border-b border-slate-200 bg-slate-50"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              disabled={isSubmitting}
              onClick={() => switchMode('login')}
              className={`py-4 text-sm font-extrabold flex items-center justify-center gap-2 border-b-3 transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'border-[#F97316] text-[#1E293B] bg-white'
                  : 'border-transparent text-slate-500 hover:text-[#1E293B]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>{t(lang, 'authTabLogin')}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              disabled={isSubmitting}
              onClick={() => switchMode('signup')}
              className={`py-4 text-sm font-extrabold flex items-center justify-center gap-2 border-b-3 transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'border-[#F97316] text-[#1E293B] bg-white'
                  : 'border-transparent text-slate-500 hover:text-[#1E293B]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>{t(lang, 'authTabSignup')}</span>
            </button>
          </div>

          <div className="p-6 sm:p-7">
            {visibleError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{visibleError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {mode === 'forgot' ? (
              <ForgotPasswordPage
                embedded
                lang={lang}
                onBackToLogin={() => switchMode('login')}
              />
            ) : mode === 'reset' ? (
              <ResetPasswordPage
                embedded
                lang={lang}
                initialToken={resetToken}
                onBackToLogin={() => switchMode('login')}
                onRequestNewReset={() => switchMode('forgot')}
              />
            ) : mode === 'login' ? (
              <div className="auth-fade-in space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1E293B]">
                    {t(lang, 'authLoginHeading')}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
                    {t(lang, 'authLoginSubheading')}
                  </p>
                </div>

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
                      <div className="space-y-1.5">
                        <p>{t(lang, 'authForgotPasswordHint')}</p>
                        <button
                          type="button"
                          onClick={() =>
                            onForgotPassword
                              ? onForgotPassword()
                              : switchMode('forgot')
                          }
                          className="text-xs font-extrabold text-[#F97316] hover:text-[#EA580C] underline underline-offset-4 cursor-pointer"
                        >
                          {t(lang, 'authResetViaEmailLink')}
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Close password help"
                      onClick={() => setShowForgotHelp(false)}
                      className="text-xs font-extrabold text-slate-500 hover:text-[#1E293B] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-1"
                    >
                      ✕
                    </button>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-identifier"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authEmailOrMobile')}
                    </label>
                    <div className="relative">
                      <Mail
                        className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                          fieldErrors.identifier ? 'text-red-500' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <input
                        ref={loginIdentifierRef}
                        id="login-identifier"
                        type="text"
                        autoComplete="username"
                        disabled={isSubmitting}
                        value={identifier}
                        onChange={(e) => {
                          setIdentifier(e.target.value);
                          clearFieldError('identifier');
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="name@fleet.in or 9848012345"
                        aria-invalid={Boolean(fieldErrors.identifier)}
                        aria-describedby={
                          fieldErrors.identifier ? 'login-identifier-error' : undefined
                        }
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 text-sm font-bold text-[#1E293B] transition-colors ${
                          fieldErrors.identifier
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
                        }`}
                      />
                    </div>
                    {fieldErrors.identifier && (
                      <p
                        id="login-identifier-error"
                        className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{fieldErrors.identifier}</span>
                      </p>
                    )}
                  </div>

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
                        ref={loginPasswordRef}
                        id="login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        disabled={isSubmitting}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearFieldError('password');
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="••••••••"
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={
                          fieldErrors.password ? 'login-password-error' : undefined
                        }
                        className={`w-full pl-10 pr-11 py-3 rounded-xl border-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/30 text-sm font-bold text-[#1E293B] transition-colors ${
                          fieldErrors.password
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-200 hover:border-slate-300 focus:border-[#1E293B]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-[#1E293B] hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#F97316] cursor-pointer transition-colors"
                        aria-label={
                          showLoginPassword
                            ? 'Hide login password'
                            : 'Show login password'
                        }
                        aria-pressed={showLoginPassword}
                        aria-controls="login-password"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p
                        id="login-password-error"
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
                      htmlFor="auth-remember-me"
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 cursor-pointer select-none hover:text-[#1E293B] transition-colors"
                    >
                      <input
                        id="auth-remember-me"
                        type="checkbox"
                        checked={rememberMe}
                        disabled={isSubmitting}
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

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-65 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F97316]"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {isSubmitting ? t(lang, 'btnSigningIn') : t(lang, 'btnSignIn')}
                    </span>
                  </button>
                </form>

                {/* Register Navigation Link */}
                <div className="pt-3 border-t border-slate-100 text-center text-xs sm:text-sm font-semibold text-slate-600">
                  <span>{t(lang, 'authNoAccountPrompt')} </span>
                  <a
                    href="#register"
                    onClick={(e) => {
                      e.preventDefault();
                      switchMode('signup');
                    }}
                    className="font-extrabold text-[#F97316] hover:text-[#EA580C] underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-1"
                  >
                    {t(lang, 'authRegisterLink')}
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="signup-fullname"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    {t(lang, 'authFullName')}
                  </label>
                  <input
                    id="signup-fullname"
                    type="text"
                    autoComplete="name"
                    disabled={isSubmitting}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                    placeholder="e.g. Srinivas Transport"
                    className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                      fieldErrors.fullName
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-slate-200 focus:border-[#1E293B]'
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <p
                      id="signup-fullname-error"
                      className="mt-1 text-xs font-bold text-red-600"
                    >
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authEmail')}
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      disabled={isSubmitting}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? 'signup-email-error' : undefined
                      }
                      placeholder="name@fleet.in"
                      className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                        fieldErrors.email
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-[#1E293B]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p
                        id="signup-email-error"
                        className="mt-1 text-xs font-bold text-red-600"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-mobile"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authMobile')}
                    </label>
                    <input
                      id="signup-mobile"
                      type="tel"
                      autoComplete="tel"
                      disabled={isSubmitting}
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value);
                        clearFieldError('mobile');
                      }}
                      aria-invalid={Boolean(fieldErrors.mobile)}
                      aria-describedby={
                        fieldErrors.mobile ? 'signup-mobile-error' : undefined
                      }
                      placeholder="9848012345"
                      className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                        fieldErrors.mobile
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-[#1E293B]'
                      }`}
                    />
                    {fieldErrors.mobile && (
                      <p
                        id="signup-mobile-error"
                        className="mt-1 text-xs font-bold text-red-600"
                      >
                        {fieldErrors.mobile}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authPassword')}
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showSignupPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        disabled={isSubmitting}
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value);
                          clearFieldError('password');
                        }}
                        placeholder="Min 8 chars, letters & number"
                        className={`w-full pl-4 pr-11 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                          fieldErrors.password
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-200 focus:border-[#1E293B]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#F97316] cursor-pointer"
                        aria-label={
                          showSignupPassword
                            ? 'Hide registration password'
                            : 'Show registration password'
                        }
                        aria-pressed={showSignupPassword}
                        aria-controls="signup-password"
                      >
                        {showSignupPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="mt-1 text-xs font-bold text-red-600">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authConfirmPassword')}
                    </label>
                    <div className="relative">
                      <input
                        id="signup-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        disabled={isSubmitting}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearFieldError('confirmPassword');
                        }}
                        placeholder="Re-enter password"
                        className={`w-full pl-4 pr-11 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                          fieldErrors.confirmPassword
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-200 focus:border-[#1E293B]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#F97316] cursor-pointer"
                        aria-label={
                          showConfirmPassword
                            ? 'Hide confirm password'
                            : 'Show confirm password'
                        }
                        aria-pressed={showConfirmPassword}
                        aria-controls="signup-confirm-password"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && (
                      <p className="mt-1 text-xs font-bold text-red-600">
                        {fieldErrors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    {t(lang, 'authSelectRole')}
                  </span>
                  <div
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                    role="radiogroup"
                    aria-label={t(lang, 'authSelectRole')}
                  >
                    {ROLE_OPTIONS.map((r) => {
                      const Icon = r.icon;
                      const active = role === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={isSubmitting}
                          onClick={() => {
                            setRole(r.id);
                            clearFieldError('role');
                          }}
                          className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer ${
                            active
                              ? 'border-[#F97316] bg-orange-50 text-[#1E293B]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 ${
                              active ? 'text-[#F97316]' : 'text-slate-400'
                            }`}
                          />
                          <span className="text-xs font-extrabold leading-snug">
                            {t(lang, r.labelKey)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.role && (
                    <p className="mt-1 text-xs font-bold text-red-600">
                      {fieldErrors.role}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:opacity-65 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {isSubmitting
                      ? t(lang, 'btnCreatingAccount')
                      : t(lang, 'btnCreateAccount')}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
