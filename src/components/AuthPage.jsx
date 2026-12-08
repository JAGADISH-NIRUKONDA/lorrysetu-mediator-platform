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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, t } from '../i18n/translations';
import { validateLoginForm } from '../utils/loginValidation';

export default function AuthPage({ lang, onLangChange }) {
  const { login, loginDemo, signup, demoUsers } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState({});
  const [isLoginSubmitting, setIsLoginSubmitting] = useState(false);

  const loginTimerRef = useRef(null);
  const loginEmailRef = useRef(null);
  const loginPasswordRef = useRef(null);

  useEffect(() => {
    return () => {
      if (loginTimerRef.current) {
        clearTimeout(loginTimerRef.current);
      }
    };
  }, []);

  // Signup form state
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [role, setRole] = useState('buyer');

  const [errorKey, setErrorKey] = useState('');

  const clearLoginFieldError = (field) => {
    setLoginErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (isLoginSubmitting) return;

    setErrorKey('');
    const validation = validateLoginForm({ email: identifier, password });
    if (!validation.isValid) {
      setLoginErrors(validation.errorKeys);
      if (validation.errorKeys.email && loginEmailRef.current) {
        loginEmailRef.current.focus();
      } else if (validation.errorKeys.password && loginPasswordRef.current) {
        loginPasswordRef.current.focus();
      }
      return;
    }

    setLoginErrors({});
    setIsLoginSubmitting(true);

    loginTimerRef.current = setTimeout(() => {
      const res = login({ identifier: identifier.trim(), password });
      setIsLoginSubmitting(false);
      if (!res.ok) {
        setErrorKey(res.errorKey);
      }
    }, 150);
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setErrorKey('');
    const res = signup({
      fullName,
      username,
      email,
      password: signupPassword,
      role,
    });
    if (!res.ok) {
      setErrorKey(res.errorKey);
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
                    onClick={() => loginDemo(demo.role)}
                    className={`w-full p-3.5 rounded-xl border-2 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${demo.accent}`}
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
              onClick={() => {
                setMode('login');
                setErrorKey('');
                setLoginErrors({});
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
              onClick={() => {
                if (loginTimerRef.current) {
                  clearTimeout(loginTimerRef.current);
                }
                setIsLoginSubmitting(false);
                setMode('signup');
                setErrorKey('');
                setLoginErrors({});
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
            {errorKey && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{t(lang, errorKey)}</span>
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
                    ref={loginEmailRef}
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      clearLoginFieldError('email');
                      if (errorKey) setErrorKey('');
                    }}
                    placeholder={t(lang, 'authEmailPlaceholder')}
                    aria-invalid={Boolean(loginErrors.email)}
                    aria-describedby={
                      loginErrors.email ? 'login-email-error' : undefined
                    }
                    className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                      loginErrors.email
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-slate-200 focus:border-[#1E293B]'
                    }`}
                  />
                  {loginErrors.email && (
                    <p
                      id="login-email-error"
                      role="alert"
                      className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t(lang, loginErrors.email)}</span>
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
                      ref={loginPasswordRef}
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearLoginFieldError('password');
                        if (errorKey) setErrorKey('');
                      }}
                      placeholder="••••••••"
                      aria-invalid={Boolean(loginErrors.password)}
                      aria-describedby={
                        loginErrors.password ? 'login-password-error' : undefined
                      }
                      className={`w-full pl-4 pr-11 py-3 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                        loginErrors.password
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
                  {loginErrors.password && (
                    <p
                      id="login-password-error"
                      role="alert"
                      className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t(lang, loginErrors.password)}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoginSubmitting}
                  aria-busy={isLoginSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:bg-orange-400 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoginSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t(lang, 'btnSigningIn')}</span>
                    </>
                  ) : (
                    <span>{t(lang, 'btnSignIn')}</span>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t(lang, 'authFullName')}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Srinivas Transport"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      {t(lang, 'authUsername')}
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="srinivas_fleet"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      {t(lang, 'authEmail')}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@fleet.in"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t(lang, 'authPassword')}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min 4 characters"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    {t(lang, 'authSelectRole')}
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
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
                          onClick={() => setRole(r.id)}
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
                          <span className="text-xs font-extrabold">
                            {t(lang, r.labelKey)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
                >
                  {t(lang, 'btnCreateAccount')}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
