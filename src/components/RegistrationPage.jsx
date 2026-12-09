import React, { useRef, useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Lock,
  Briefcase,
  ChevronDown,
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
  Truck,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n/translations';
import {
  REGISTRATION_ROLES,
  validateRegistrationInput,
} from '../utils/authValidation';

const ROLE_LABEL_KEYS = {
  customer: 'roleCustomer',
  mediator: 'roleMediator',
  truck_owner: 'roleTruckOwner',
  driver: 'roleDriver',
  transport_company: 'roleTransportCompany',
};

export default function RegistrationPage({
  lang = 'en',
  onSwitchToLogin,
  onRegisterSuccess,
  embedded = false,
}) {
  const { signup } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState('customer');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const submitLockRef = useRef(false);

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

    setErrorMsg('');
    const validation = validateRegistrationInput({
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      role,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setErrorMsg(Object.values(validation.errors)[0] || '');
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
        password,
        confirmPassword,
        role: validation.normalized.role,
      });

      if (!res.ok) {
        setFieldErrors(res.fieldErrors || {});
        setErrorMsg(res.error || t(lang, 'authDuplicateUser'));
        return;
      }

      if (onRegisterSuccess) {
        onRegisterSuccess(res.user);
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const formContent = (
    <div className="shipper-animate-in space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B] tracking-tight">
          {t(lang, 'authTabSignup')}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
          {t(lang, 'authRegSubtitle')}
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-bold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="reg-fullname"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            {t(lang, 'authFullName')}
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-fullname"
              type="text"
              autoComplete="name"
              disabled={isSubmitting}
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                clearFieldError('fullName');
              }}
              placeholder="e.g. Srinivas Transport"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] bg-white transition-colors ${
                fieldErrors.fullName
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 focus:border-[#1E293B]'
              }`}
            />
          </div>
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs font-bold text-red-600">
              {fieldErrors.fullName}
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
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                disabled={isSubmitting}
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                placeholder="e.g. name@fleet.in"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] bg-white transition-colors ${
                  fieldErrors.email
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#1E293B]'
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-bold text-red-600">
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
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-mobile"
                type="tel"
                autoComplete="tel"
                disabled={isSubmitting}
                required
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  clearFieldError('mobile');
                }}
                placeholder="e.g. +91 98480 12345"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] bg-white transition-colors ${
                  fieldErrors.mobile
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#1E293B]'
                }`}
              />
            </div>
            {fieldErrors.mobile && (
              <p className="mt-1 text-xs font-bold text-red-600">
                {fieldErrors.mobile}
              </p>
            )}
          </div>
        </div>

        {/* User Role Selection Dropdown */}
        <div>
          <label
            htmlFor="reg-role"
            className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
          >
            {t(lang, 'authSelectRole')}
          </label>
          <div className="relative">
            <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="reg-role"
              value={role}
              disabled={isSubmitting}
              onChange={(e) => {
                setRole(e.target.value);
                clearFieldError('role');
              }}
              className="w-full appearance-none pl-10 pr-10 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#1E293B] focus:outline-none text-sm font-bold text-[#1E293B] bg-white cursor-pointer transition-colors"
            >
              {REGISTRATION_ROLES.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {t(lang, ROLE_LABEL_KEYS[opt.id] || 'roleCustomer')}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          {fieldErrors.role && (
            <p className="mt-1 text-xs font-bold text-red-600">
              {fieldErrors.role}
            </p>
          )}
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
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                disabled={isSubmitting}
                required
                minLength={8}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
                placeholder="Min 8 chars, letters & number"
                className={`w-full pl-10 pr-11 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] bg-white transition-colors ${
                  fieldErrors.password
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#1E293B]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1E293B] transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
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
              htmlFor="reg-confirm-password"
              className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
            >
              {t(lang, 'authConfirmPassword')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                disabled={isSubmitting}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError('confirmPassword');
                }}
                placeholder="Re-enter password"
                className={`w-full pl-10 pr-11 py-2.5 rounded-xl border-2 focus:outline-none text-sm font-bold text-[#1E293B] bg-white transition-colors ${
                  fieldErrors.confirmPassword
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#1E293B]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1E293B] transition-colors cursor-pointer"
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                aria-pressed={showConfirmPassword}
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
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

        {/* Register CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="w-full py-3.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-65 disabled:cursor-not-allowed active:scale-[0.99] text-white font-extrabold text-sm shadow-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          <span>
            {isSubmitting ? t(lang, 'btnCreatingAccount') : t(lang, 'btnRegister')}
          </span>
        </button>
      </form>

      {/* Link to Existing Login Page */}
      {onSwitchToLogin && (
        <div className="pt-3 border-t border-slate-100 text-center text-xs sm:text-sm font-semibold text-slate-600">
          <span>{t(lang, 'authAlreadyHaveAccount')} </span>
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="inline-flex items-center gap-1 font-extrabold text-[#F97316] hover:text-[#EA580C] underline underline-offset-4 cursor-pointer"
          >
            <span>{t(lang, 'btnSignIn')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return formContent;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="bg-[#1E293B] text-white border-b border-slate-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shadow-sm">
              <Truck className="w-6 h-6 text-white" strokeWidth={2.4} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight">
                  {t(lang, 'brandName')}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#16A34A] text-white">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  200-Pt
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                {t(lang, 'brandTagline')}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          {formContent}
        </div>
      </main>
    </div>
  );
}
