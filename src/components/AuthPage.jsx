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
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, t } from '../i18n/translations';
import {
  getPasswordChecks,
  validateRegistration,
} from '../utils/registerValidation';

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
  const [role, setRole] = useState('');

  const [errorKey, setErrorKey] = useState('');
  const [signupErrorKeys, setSignupErrorKeys] = useState({});

  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const mobileRef = useRef(null);
  const signupPasswordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const roleGroupRef = useRef(null);

  const clearSignupFieldError = (field) => {
    setSignupErrorKeys((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (errorKey) setErrorKey('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorKey('');
    const res = login({ identifier, password });
    if (!res.ok) {
      setErrorKey(res.errorKey);
    }
  };

  const focusFirstInvalidField = (errorKeys) => {
    const fieldOrder = [
      ['fullName', fullNameRef],
      ['email', emailRef],
      ['mobile', mobileRef],
      ['password', signupPasswordRef],
      ['confirmPassword', confirmPasswordRef],
      ['role', roleGroupRef],
    ];
    for (const [field, ref] of fieldOrder) {
      if (errorKeys[field] && ref.current) {
        if (typeof ref.current.focus === 'function') {
          ref.current.focus();
        }
        break;
      }
    }
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setErrorKey('');

    const validation = validateRegistration({
      fullName,
      email,
      mobile,
      password: signupPassword,
      confirmPassword,
      role,
    });

    if (!validation.isValid) {
      setSignupErrorKeys(validation.errorKeys);
      focusFirstInvalidField(validation.errorKeys);
      return;
    }

    setSignupErrorKeys({});
    const res = signup({
      fullName,
      email,
      mobile,
      password: signupPassword,
      confirmPassword,
      role,
    });
    if (!res.ok) {
      if (res.fieldErrorKeys) {
        setSignupErrorKeys(res.fieldErrorKeys);
      }
      setErrorKey(res.errorKey);
    }
  };

  const passwordChecks = getPasswordChecks(signupPassword);
  const passwordRequirements = [
    { key: 'pwdReqLength', met: passwordChecks.minLength },
    { key: 'pwdReqUpper', met: passwordChecks.hasUppercase },
    { key: 'pwdReqLower', met: passwordChecks.hasLowercase },
    { key: 'pwdReqNumber', met: passwordChecks.hasNumber },
    { key: 'pwdReqSpecial', met: passwordChecks.hasSpecialChar },
  ];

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
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 border-b border-slate-200 bg-slate-50"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setErrorKey('');
                setSignupErrorKeys({});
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
              onClick={() => {
                setMode('signup');
                setErrorKey('');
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
                      aria-label={showPassword ? 'Hide login password' : 'Show login password'}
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
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    {t(lang, 'authFullName')}
                  </label>
                  <input
                    ref={fullNameRef}
                    id="reg-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearSignupFieldError('fullName');
                    }}
                    placeholder="e.g. Srinivas Transport"
                    aria-invalid={Boolean(signupErrorKeys.fullName)}
                    aria-describedby={
                      signupErrorKeys.fullName ? 'reg-fullname-error' : undefined
                    }
                    className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                      signupErrorKeys.fullName
                        ? 'border-red-400 focus:border-red-500 bg-red-50/30'
                        : 'border-slate-200 focus:border-[#1E293B]'
                    }`}
                  />
                  {signupErrorKeys.fullName && (
                    <p
                      id="reg-fullname-error"
                      role="alert"
                      className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t(lang, signupErrorKeys.fullName)}</span>
                    </p>
                  )}
                </div>

                {/* Email & Mobile Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {t(lang, 'authEmail')}
                    </label>
                    <input
                      ref={emailRef}
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearSignupFieldError('email');
                      }}
                      placeholder="name@fleet.in"
                      aria-invalid={Boolean(signupErrorKeys.email)}
                      aria-describedby={
                        signupErrorKeys.email ? 'reg-email-error' : undefined
                      }
                      className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                        signupErrorKeys.email
                          ? 'border-red-400 focus:border-red-500 bg-red-50/30'
                          : 'border-slate-200 focus:border-[#1E293B]'
                      }`}
                    />
                    {signupErrorKeys.email && (
                      <p
                        id="reg-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{t(lang, signupErrorKeys.email)}</span>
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
                      ref={mobileRef}
                      id="reg-mobile"
                      type="tel"
                      autoComplete="tel"
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value);
                        clearSignupFieldError('mobile');
                      }}
                      placeholder="9848012345"
                      aria-invalid={Boolean(signupErrorKeys.mobile)}
                      aria-describedby={
                        signupErrorKeys.mobile ? 'reg-mobile-error' : undefined
                      }
                      className={`w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                        signupErrorKeys.mobile
                          ? 'border-red-400 focus:border-red-500 bg-red-50/30'
                          : 'border-slate-200 focus:border-[#1E293B]'
                      }`}
                    />
                    {signupErrorKeys.mobile && (
                      <p
                        id="reg-mobile-error"
                        role="alert"
                        className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{t(lang, signupErrorKeys.mobile)}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Password & Confirm Password */}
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
                        ref={signupPasswordRef}
                        id="reg-password"
                        type={showSignupPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={signupPassword}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setSignupPassword(nextVal);
                          clearSignupFieldError('password');
                          if (confirmPassword && nextVal === confirmPassword) {
                            clearSignupFieldError('confirmPassword');
                          }
                        }}
                        placeholder="Min 8 chars"
                        aria-invalid={Boolean(signupErrorKeys.password)}
                        aria-describedby={
                          signupErrorKeys.password
                            ? 'reg-password-error'
                            : 'reg-password-hints'
                        }
                        className={`w-full pl-4 pr-11 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                          signupErrorKeys.password
                            ? 'border-red-400 focus:border-red-500 bg-red-50/30'
                            : 'border-slate-200 focus:border-[#1E293B]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={
                          showSignupPassword
                            ? 'Hide registration password'
                            : 'Show registration password'
                        }
                      >
                        {showSignupPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {signupErrorKeys.password && (
                      <p
                        id="reg-password-error"
                        role="alert"
                        className="mt-1.5 text-xs font-bold text-red-600 flex items-start gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{t(lang, signupErrorKeys.password)}</span>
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
                        ref={confirmPasswordRef}
                        id="reg-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearSignupFieldError('confirmPassword');
                        }}
                        placeholder="Re-enter password"
                        aria-invalid={Boolean(signupErrorKeys.confirmPassword)}
                        aria-describedby={
                          signupErrorKeys.confirmPassword
                            ? 'reg-confirm-password-error'
                            : undefined
                        }
                        className={`w-full pl-4 pr-11 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] transition-colors ${
                          signupErrorKeys.confirmPassword
                            ? 'border-red-400 focus:border-red-500 bg-red-50/30'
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
                    {signupErrorKeys.confirmPassword && (
                      <p
                        id="reg-confirm-password-error"
                        role="alert"
                        className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{t(lang, signupErrorKeys.confirmPassword)}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Live Password Requirement Pills */}
                <div
                  id="reg-password-hints"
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
                      {req.met && <Check className="w-3 h-3 shrink-0" />}
                      <span>{t(lang, req.key)}</span>
                    </span>
                  ))}
                </div>

                {/* User Role Selection */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    {t(lang, 'authSelectRole')}
                  </span>
                  <div
                    ref={roleGroupRef}
                    tabIndex={-1}
                    role="radiogroup"
                    aria-label={t(lang, 'authSelectRole')}
                    aria-invalid={Boolean(signupErrorKeys.role)}
                    aria-describedby={
                      signupErrorKeys.role ? 'reg-role-error' : undefined
                    }
                    className={`grid grid-cols-3 gap-2.5 p-1 rounded-2xl transition-colors focus:outline-none ${
                      signupErrorKeys.role ? 'ring-2 ring-red-400 bg-red-50/30' : ''
                    }`}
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
                          onClick={() => {
                            setRole(r.id);
                            clearSignupFieldError('role');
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
                          <span className="text-xs font-extrabold">
                            {t(lang, r.labelKey)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {signupErrorKeys.role && (
                    <p
                      id="reg-role-error"
                      role="alert"
                      className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t(lang, signupErrorKeys.role)}</span>
                    </p>
                  )}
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
