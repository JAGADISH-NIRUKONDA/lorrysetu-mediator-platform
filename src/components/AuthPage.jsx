import React, { useRef, useState } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, t } from '../i18n/translations';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function normalizeIndianMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

function validateSignupFields({
  fullName,
  email,
  mobile,
  password,
  confirmPassword,
  role,
}) {
  const errors = {};
  const cleanName = String(fullName || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanMobile = normalizeIndianMobile(mobile);

  if (cleanName.length < 3) {
    errors.fullName = 'Full name must be at least 3 characters.';
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!INDIAN_MOBILE_REGEX.test(cleanMobile)) {
    errors.mobile = 'Please enter a valid 10-digit Indian mobile number.';
  }
  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/\d/.test(password) ||
    !/[^A-Za-z0-9\s]/.test(password)
  ) {
    errors.password =
      'Password must be 8+ chars with uppercase, lowercase, number, and special character.';
  }
  if (!confirmPassword || confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!['buyer', 'seller', 'mediator'].includes(role)) {
    errors.role = 'Please select a valid account role.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedMobile: cleanMobile,
    normalizedEmail: cleanEmail,
    normalizedName: cleanName,
  };
}

export default function AuthPage({ lang, onLangChange }) {
  const { login, loginDemo, signup, demoUsers } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Signup form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState('buyer');

  // Feedback & submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inFlightRef = useRef(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (errorMsg) setErrorMsg('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    const res = login({ identifier, password });
    if (!res.ok) {
      setErrorMsg(t(lang, res.errorKey || 'authInvalidCredentials'));
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (inFlightRef.current || isSubmitting) return;

    setErrorMsg('');
    setSuccessMsg('');

    const validation = validateSignupFields({
      fullName,
      email,
      mobile,
      password: signupPassword,
      confirmPassword,
      role,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setErrorMsg(Object.values(validation.errors)[0] || '');
      return;
    }

    setFieldErrors({});
    inFlightRef.current = true;
    setIsSubmitting(true);

    try {
      const res = await signup({
        fullName: validation.normalizedName,
        email: validation.normalizedEmail,
        mobile: validation.normalizedMobile,
        password: signupPassword,
        confirmPassword,
        role,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors || {});
        setErrorMsg(res.error || 'Registration failed. Please try again.');
        return;
      }

      // Clear sensitive form inputs (never retain plain-text passwords) and redirect to login view
      setFullName('');
      setEmail('');
      setMobile('');
      setSignupPassword('');
      setConfirmPassword('');
      setFieldErrors({});
      setIdentifier(validation.normalizedEmail);
      setPassword('');
      setMode('login');
      setSuccessMsg(res.message || t(lang, 'authRegisterSuccess'));
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const demoAccounts = [
    {
      role: 'buyer',
      titleKey: 'demoBuyerBtn',
      icon: ShoppingBag,
      accent: 'border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#1E293B]',
      badge: 'bg-[#1E293B] text-white',
    },
    {
      role: 'seller',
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
  ].map((meta) => {
    const user = demoUsers.find((u) => u.role === meta.role);
    return {
      ...meta,
      displayName: user?.fullName || '',
      creds: user ? `${user.username} • ${user.email}` : '',
    };
  });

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
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Platform Value + One-Click Demo Logins */}
        <div className="lg:col-span-6 space-y-6">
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

          {/* 3 One-Click Demo Login Cards */}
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
              {demoAccounts.map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.role}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => loginDemo(demo.role)}
                    className={`w-full p-3.5 rounded-xl border-2 flex items-center justify-between gap-3 text-left transition-all cursor-pointer disabled:opacity-60 ${demo.accent}`}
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
        </div>

        {/* Right: Login / Sign Up Card */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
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
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setFieldErrors({});
              }}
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
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
                setSuccessMsg('');
                setFieldErrors({});
              }}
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
            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    {t(lang, 'authEmailOrUsername')}
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t(lang, 'authEmailOrUsername')}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    {t(lang, 'authPassword')}
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-4 pr-11 py-3 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={
                        showPassword ? 'Hide login password' : 'Show login password'
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
                >
                  {t(lang, 'btnSignIn')}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    {t(lang, 'authFullName')}
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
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
                    <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authEmail')}
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      disabled={isSubmitting}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="name@fleet.in"
                      className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                        fieldErrors.email
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-[#1E293B]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-mobile"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authMobile')}
                    </label>
                    <input
                      id="reg-mobile"
                      type="tel"
                      disabled={isSubmitting}
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value);
                        clearFieldError('mobile');
                      }}
                      placeholder="9848012345"
                      className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                        fieldErrors.mobile
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-[#1E293B]'
                      }`}
                    />
                    {fieldErrors.mobile && (
                      <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                        {fieldErrors.mobile}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authPassword')}
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showSignupPassword ? 'text' : 'password'}
                        disabled={isSubmitting}
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value);
                          clearFieldError('password');
                        }}
                        placeholder="Min 8 chars, strong"
                        className={`w-full pl-4 pr-11 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] ${
                          fieldErrors.password
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-slate-200 focus:border-[#1E293B]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={
                          showSignupPassword ? 'Hide password' : 'Show password'
                        }
                      >
                        {showSignupPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm-password"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authConfirmPassword')}
                    </label>
                    <div className="relative">
                      <input
                        id="reg-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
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
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={
                          showConfirmPassword
                            ? 'Hide confirm password'
                            : 'Show confirm password'
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && (
                      <p role="alert" className="mt-1 text-xs font-bold text-red-600">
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
                    role="radiogroup"
                    aria-label={t(lang, 'authSelectRole')}
                    className="grid grid-cols-3 gap-2.5"
                  >
                    {[
                      { id: 'buyer', labelKey: 'roleBuyer', icon: ShoppingBag },
                      { id: 'seller', labelKey: 'roleSeller', icon: Tag },
                      { id: 'mediator', labelKey: 'roleMediator', icon: ClipboardCheck },
                    ].map((r) => {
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
                          className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer disabled:opacity-60 ${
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
                          <span className="text-xs font-extrabold">
                            {t(lang, r.labelKey)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.role && (
                    <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                      {fieldErrors.role}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:opacity-65 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {isSubmitting
                      ? t(lang, 'btnRegistering')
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
