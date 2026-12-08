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
  Loader2,
  Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, t } from '../i18n/translations';
import {
  REGISTRATION_ROLES,
  validateLoginInput,
  validateRegistrationInput,
} from '../utils/authValidation';

const ROLE_ICON_MAP = {
  customer: ShoppingBag,
  mediator: ClipboardCheck,
  truck_owner: Tag,
  driver: Truck,
  transport_company: Building2,
};

const ROLE_LABEL_KEYS = {
  customer: 'roleCustomer',
  mediator: 'roleMediator',
  truck_owner: 'roleTruckOwner',
  driver: 'roleDriver',
  transport_company: 'roleTransportCompany',
};

export default function AuthPage({
  lang,
  onLangChange,
  initialMode = 'login',
  onModeChange,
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

  const handleTabSwitch = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setLoginFieldErrors({});
    setSignupFieldErrors({});
    if (clearSessionNotice) clearSessionNotice();
    if (onModeChange) onModeChange(nextMode);
  };

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginFieldErrors, setLoginFieldErrors] = useState({});

  // Signup form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState('customer');
  const [signupFieldErrors, setSignupFieldErrors] = useState({});

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const clearLoginFieldError = (field) => {
    setLoginFieldErrors((prev) => {
      if (!prev[field] && !prev.identifier) return prev;
      const next = { ...prev };
      delete next[field];
      if (field === 'email') delete next.identifier;
      return next;
    });
  };

  const clearSignupFieldError = (field) => {
    setSignupFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setErrorMsg('');
    const validation = validateLoginInput({ identifier, password });
    if (!validation.valid) {
      setLoginFieldErrors(validation.errors);
      return;
    }

    setLoginFieldErrors({});
    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const res = await login({
        identifier: validation.normalizedIdentifier,
        password,
      });
      if (!res.ok) {
        if (res.fieldErrors && Object.keys(res.fieldErrors).length > 0) {
          setLoginFieldErrors(res.fieldErrors);
        }
        setErrorMsg(res.error || t(lang, 'authInvalidCredentials'));
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    setErrorMsg('');
    const validation = validateRegistrationInput({
      fullName,
      email,
      mobile,
      password: signupPassword,
      confirmPassword,
      role,
    });
    if (!validation.valid) {
      setSignupFieldErrors(validation.errors);
      setErrorMsg(Object.values(validation.errors)[0] || t(lang, 'authMissingFields'));
      return;
    }

    setSignupFieldErrors({});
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
        if (res.fieldErrors && Object.keys(res.fieldErrors).length > 0) {
          setSignupFieldErrors(res.fieldErrors);
        }
        setErrorMsg(res.error || t(lang, 'authDuplicateUser'));
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoRole) => {
    if (submitLockRef.current || isSubmitting) return;
    setErrorMsg('');
    setLoginFieldErrors({});
    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const res = await loginDemo(demoRole);
      if (!res.ok) {
        setErrorMsg(res.error || t(lang, 'authInvalidCredentials'));
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const demoAccounts = [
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
  ].map((meta) => {
    const user = demoUsers.find((u) => u.role === meta.role);
    return {
      ...meta,
      displayName: user?.fullName || '',
      creds: user?.email
        ? `${user.username || user.fullName} • ${user.email}`
        : user?.fullName || meta.role,
    };
  });

  const emailError = loginFieldErrors.email || loginFieldErrors.identifier;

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
        </div>

        {/* Right: Login / Sign Up Card */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Toggle Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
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
              onClick={() => handleTabSwitch('signup')}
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
            {(errorMsg || sessionNotice) && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg || sessionNotice}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    {t(lang, 'authEmail')}
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      clearLoginFieldError('email');
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder={t(lang, 'authEmailPlaceholder')}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'login-email-error' : undefined}
                    className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                      emailError
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-slate-200 focus:border-[#1E293B]'
                    }`}
                  />
                  {emailError && (
                    <p
                      id="login-email-error"
                      role="alert"
                      className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{emailError}</span>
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
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearLoginFieldError('password');
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="••••••••"
                      aria-invalid={Boolean(loginFieldErrors.password)}
                      aria-describedby={
                        loginFieldErrors.password ? 'login-password-error' : undefined
                      }
                      className={`w-full pl-4 pr-11 py-3 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                        loginFieldErrors.password
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-[#1E293B]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Toggle password visibility"
                      aria-pressed={showPassword}
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {loginFieldErrors.password && (
                    <p
                      id="login-password-error"
                      role="alert"
                      className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{loginFieldErrors.password}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:bg-orange-400 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t(lang, 'btnSigningIn')}</span>
                    </>
                  ) : (
                    <span>{t(lang, 'btnSignIn')}</span>
                  )}
                </button>
              </form>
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
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearSignupFieldError('fullName');
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="e.g. Srinivas Transport"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                  />
                  {signupFieldErrors.fullName && (
                    <p className="mt-1 text-xs font-bold text-red-600">
                      {signupFieldErrors.fullName}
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
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearSignupFieldError('email');
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="name@fleet.in"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                    />
                    {signupFieldErrors.email && (
                      <p className="mt-1 text-xs font-bold text-red-600">
                        {signupFieldErrors.email}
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
                      required
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value);
                        clearSignupFieldError('mobile');
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="9848012345"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                    />
                    {signupFieldErrors.mobile && (
                      <p className="mt-1 text-xs font-bold text-red-600">
                        {signupFieldErrors.mobile}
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
                        required
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value);
                          clearSignupFieldError('password');
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder="Min 8 chars, letters & number"
                        className="w-full pl-4 pr-10 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label="Toggle signup password visibility"
                      >
                        {showSignupPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {signupFieldErrors.password && (
                      <p className="mt-1 text-xs font-bold text-red-600">
                        {signupFieldErrors.password}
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
                        required
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearSignupFieldError('confirmPassword');
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder="Re-enter password"
                        className="w-full pl-4 pr-10 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {signupFieldErrors.confirmPassword && (
                      <p className="mt-1 text-xs font-bold text-red-600">
                        {signupFieldErrors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    {t(lang, 'authSelectRole')}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {REGISTRATION_ROLES.map((r) => {
                      const Icon = ROLE_ICON_MAP[r.id] || ShoppingBag;
                      const active = role === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setRole(r.id);
                            clearSignupFieldError('role');
                          }}
                          className={`p-2.5 rounded-xl border-2 flex flex-col items-center gap-1 text-center transition-all cursor-pointer ${
                            active
                              ? 'border-[#F97316] bg-orange-50 text-[#1E293B]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 ${
                              active ? 'text-[#F97316]' : 'text-slate-400'
                            }`}
                          />
                          <span className="text-xs font-extrabold">
                            {t(lang, ROLE_LABEL_KEYS[r.id] || 'roleBuyer')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:bg-green-600/60 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t(lang, 'btnCreatingAccount')}</span>
                    </>
                  ) : (
                    <span>{t(lang, 'btnCreateAccount')}</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
