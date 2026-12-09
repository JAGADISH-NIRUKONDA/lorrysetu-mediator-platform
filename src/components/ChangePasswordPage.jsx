import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import { validateChangePasswordInput } from '../utils/authValidation';
import { t } from '../i18n/translations';

export default function ChangePasswordPage({
  lang = 'en',
  currentUser = null,
  onBack,
  onCancel,
  onSubmitChangePassword,
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState(''); // 'success' | 'error' | ''

  const isSubmittingRef = useRef(false);
  const isMountedRef = useRef(true);
  const timerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const clearFeedback = () => {
    if (statusMessage) {
      setStatusMessage('');
      setStatusType('');
    }
  };

  const resetFormState = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setErrors({});
  };

  const handleCurrentPasswordChange = (e) => {
    setCurrentPassword(e.target.value);
    clearFeedback();
    if (errors.currentPassword) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.currentPassword;
        return next;
      });
    }
  };

  const handleNewPasswordChange = (e) => {
    setNewPassword(e.target.value);
    clearFeedback();
    if (errors.newPassword || errors.confirmPassword) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.newPassword;
        delete next.confirmPassword;
        return next;
      });
    }
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
    clearFeedback();
    if (errors.confirmPassword) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.confirmPassword;
        return next;
      });
    }
  };

  const handleCancel = () => {
    if (isSubmittingRef.current) return;
    resetFormState();
    clearFeedback();
    if (typeof onCancel === 'function') {
      onCancel();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;

    clearFeedback();

    const validation = validateChangePasswordInput({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      if (typeof onSubmitChangePassword === 'function') {
        const result = await onSubmitChangePassword({
          currentPassword,
          newPassword,
        });
        if (result && result.ok === false) {
          throw new Error(result.error || t(lang, 'authChangePasswordError'));
        }
      } else {
        await new Promise((resolve) => {
          timerRef.current = setTimeout(resolve, 100);
        });
      }

      if (!isMountedRef.current) return;
      resetFormState();
      setStatusType('success');
      setStatusMessage(t(lang, 'authChangePasswordSuccess'));
    } catch (err) {
      if (!isMountedRef.current) return;
      setStatusType('error');
      setStatusMessage(err?.message || t(lang, 'authChangePasswordError'));
    } finally {
      isSubmittingRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  const passwordsMatch =
    Boolean(newPassword) &&
    Boolean(confirmPassword) &&
    newPassword === confirmPassword &&
    !errors.confirmPassword;

  return (
    <section
      aria-labelledby="account-settings-heading"
      className="max-w-2xl mx-auto w-full space-y-5 motion-safe:animate-[fadeIn_0.25s_ease-out]"
    >
      {/* Top Account Settings Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#F97316]/10 text-[#F97316] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2
              id="account-settings-heading"
              className="text-xl sm:text-2xl font-extrabold text-[#1E293B] leading-snug"
            >
              {t(lang, 'authAccountSettingsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t(lang, 'authAccountSettingsSubtitle')}
            </p>
            {currentUser?.fullName && (
              <p className="text-xs font-semibold text-slate-500 pt-0.5">
                {currentUser.fullName}
                {currentUser.email ? ` • ${currentUser.email}` : ''}
              </p>
            )}
          </div>
        </div>

        {typeof onBack === 'function' && (
          <button
            type="button"
            onClick={onBack}
            data-testid="change-password-back-btn"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#1E293B] text-xs sm:text-sm font-bold transition-colors cursor-pointer self-start sm:self-center shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t(lang, 'btnBack')}</span>
          </button>
        )}
      </div>

      {/* Change Password Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-xs">
        <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
          <KeyRound className="w-5 h-5 text-[#F97316] shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-extrabold text-[#1E293B] leading-snug">
              {t(lang, 'authChangePasswordTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {t(lang, 'authChangePasswordSubtitle')}
            </p>
          </div>
        </div>

        {statusMessage && statusType === 'success' && (
          <div
            role="status"
            data-testid="change-password-success"
            className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#16A34A]/10 border border-[#16A34A]/30 px-4 py-3 text-sm font-semibold text-[#16A34A]"
          >
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {statusMessage && statusType === 'error' && (
          <div
            role="alert"
            data-testid="change-password-error"
            className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-700"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Current Password */}
          <div>
            <label
              htmlFor="change-current-password"
              className="block text-xs sm:text-sm font-bold text-[#1E293B] mb-1.5 leading-snug"
            >
              {t(lang, 'authCurrentPassword')}
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="change-current-password"
                name="currentPassword"
                type={showCurrentPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={handleCurrentPasswordChange}
                placeholder={t(lang, 'pwdPlaceholderCurrent')}
                aria-invalid={Boolean(errors.currentPassword)}
                aria-describedby={
                  errors.currentPassword ? 'change-current-password-error' : undefined
                }
                disabled={isSubmitting}
                className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm font-medium text-[#1E293B] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.currentPassword
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-slate-200 focus:border-[#F97316] focus:ring-[#F97316]/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                aria-label={
                  showCurrentPassword
                    ? t(lang, 'authHideCurrentPassword')
                    : t(lang, 'authShowCurrentPassword')
                }
                aria-pressed={showCurrentPassword}
                aria-controls="change-current-password"
                data-testid="toggle-current-password-btn"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-[#1E293B] hover:bg-slate-200/60 focus:outline-none focus:ring-2 focus:ring-[#F97316]/30 cursor-pointer"
              >
                {showCurrentPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.currentPassword && (
              <p
                id="change-current-password-error"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-red-600"
              >
                {errors.currentPassword}
              </p>
            )}
          </div>

          {/* New Password */}
          <div>
            <label
              htmlFor="change-new-password"
              className="block text-xs sm:text-sm font-bold text-[#1E293B] mb-1.5 leading-snug"
            >
              {t(lang, 'authNewPassword')}
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="change-new-password"
                name="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={handleNewPasswordChange}
                placeholder={t(lang, 'pwdPlaceholderNew')}
                aria-invalid={Boolean(errors.newPassword)}
                aria-describedby={
                  errors.newPassword ? 'change-new-password-error' : undefined
                }
                disabled={isSubmitting}
                className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm font-medium text-[#1E293B] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.newPassword
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-slate-200 focus:border-[#F97316] focus:ring-[#F97316]/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={
                  showNewPassword
                    ? t(lang, 'authHideNewPassword')
                    : t(lang, 'authShowNewPassword')
                }
                aria-pressed={showNewPassword}
                aria-controls="change-new-password"
                data-testid="toggle-new-password-btn"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-[#1E293B] hover:bg-slate-200/60 focus:outline-none focus:ring-2 focus:ring-[#F97316]/30 cursor-pointer"
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.newPassword && (
              <p
                id="change-new-password-error"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-red-600"
              >
                {errors.newPassword}
              </p>
            )}

            <PasswordStrengthMeter
              password={newPassword}
              lang={lang}
              labelTestId="change-password-strength-label"
              barTestId="change-password-strength-bar"
            />
          </div>

          {/* Confirm New Password */}
          <div>
            <label
              htmlFor="change-confirm-password"
              className="block text-xs sm:text-sm font-bold text-[#1E293B] mb-1.5 leading-snug"
            >
              {t(lang, 'authConfirmNewPassword')}
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="change-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                placeholder={t(lang, 'pwdPlaceholderConfirm')}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? 'change-confirm-password-error' : undefined
                }
                disabled={isSubmitting}
                className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm font-medium text-[#1E293B] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  errors.confirmPassword
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-slate-200 focus:border-[#F97316] focus:ring-[#F97316]/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? t(lang, 'authHideConfirmPassword')
                    : t(lang, 'authShowConfirmPassword')
                }
                aria-pressed={showConfirmPassword}
                aria-controls="change-confirm-password"
                data-testid="toggle-confirm-password-btn"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-[#1E293B] hover:bg-slate-200/60 focus:outline-none focus:ring-2 focus:ring-[#F97316]/30 cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p
                id="change-confirm-password-error"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-red-600"
              >
                {errors.confirmPassword}
              </p>
            )}
            {passwordsMatch && (
              <p
                data-testid="change-password-match-success"
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(lang, 'pwdMatchSuccess')}</span>
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              data-testid="change-password-cancel-btn"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-[#1E293B] text-sm font-bold transition-colors cursor-pointer"
            >
              {t(lang, 'btnCancel')}
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="change-password-submit-btn"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-70 disabled:cursor-not-allowed text-white text-sm font-extrabold shadow-xs transition-all cursor-pointer"
            >
              {isSubmitting && (
                <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              )}
              <span>
                {isSubmitting
                  ? t(lang, 'btnChangingPassword')
                  : t(lang, 'btnChangePassword')}
              </span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
