import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { getPasswordChecks } from '../utils/registerValidation';
import { t } from '../i18n/translations';

export function getPasswordStrengthMeta(password, lang = 'en') {
  const checks = getPasswordChecks(password);
  const score = [
    checks.minLength,
    checks.hasUppercase,
    checks.hasLowercase,
    checks.hasNumber,
    checks.hasSpecialChar,
  ].filter(Boolean).length;

  if (!password) {
    return {
      score: 0,
      widthPct: 0,
      label: t(lang, 'pwdStrengthEmpty'),
      barClass: 'bg-slate-200',
      badgeClass: 'text-slate-500',
      checks,
    };
  }

  if (score <= 2) {
    return {
      score,
      widthPct: 25,
      label: t(lang, 'pwdStrengthWeak'),
      barClass: 'bg-red-500',
      badgeClass: 'text-red-600',
      checks,
    };
  }

  if (score === 3) {
    return {
      score,
      widthPct: 50,
      label: t(lang, 'pwdStrengthFair'),
      barClass: 'bg-amber-500',
      badgeClass: 'text-amber-600',
      checks,
    };
  }

  if (score === 4) {
    return {
      score,
      widthPct: 75,
      label: t(lang, 'pwdStrengthGood'),
      barClass: 'bg-sky-500',
      badgeClass: 'text-sky-600',
      checks,
    };
  }

  return {
    score,
    widthPct: 100,
    label: t(lang, 'pwdStrengthStrong'),
    barClass: 'bg-[#16A34A]',
    badgeClass: 'text-[#16A34A]',
    checks,
  };
}

export default function PasswordStrengthMeter({
  password = '',
  lang = 'en',
  labelTestId = 'password-strength-label',
  barTestId = 'password-strength-bar',
}) {
  const meta = getPasswordStrengthMeta(password, lang);

  const rules = [
    { key: 'minLength', met: meta.checks.minLength, label: t(lang, 'pwdRuleMinLength') },
    { key: 'hasUppercase', met: meta.checks.hasUppercase, label: t(lang, 'pwdRuleUppercase') },
    { key: 'hasLowercase', met: meta.checks.hasLowercase, label: t(lang, 'pwdRuleLowercase') },
    { key: 'hasNumber', met: meta.checks.hasNumber, label: t(lang, 'pwdRuleNumber') },
    { key: 'hasSpecialChar', met: meta.checks.hasSpecialChar, label: t(lang, 'pwdRuleSpecial') },
  ];

  return (
    <div className="mt-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs font-bold leading-relaxed">
        <span className="text-slate-600">{t(lang, 'pwdStrengthLabel')}</span>
        <span data-testid={labelTestId} className={meta.badgeClass}>
          {meta.label}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={t(lang, 'pwdStrengthLabel')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={meta.widthPct}
        data-testid={barTestId}
        className="w-full h-2 rounded-full bg-slate-200 overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${meta.barClass}`}
          style={{ width: `${meta.widthPct}%` }}
        />
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`inline-flex items-center gap-1.5 text-xs font-medium leading-relaxed ${
              rule.met ? 'text-[#16A34A]' : 'text-slate-500'
            }`}
          >
            {rule.met ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#16A34A]" aria-hidden="true" />
            ) : (
              <Circle className="w-3.5 h-3.5 shrink-0 text-slate-300" aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
