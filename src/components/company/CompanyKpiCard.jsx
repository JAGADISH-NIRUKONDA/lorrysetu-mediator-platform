import React from 'react';

export default function CompanyKpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accentClass = 'bg-slate-100 text-[#1E293B]',
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-slate-300 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 truncate">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accentClass}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {subtitle && (
        <p className="mt-2.5 text-xs font-medium text-slate-500 truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
}
