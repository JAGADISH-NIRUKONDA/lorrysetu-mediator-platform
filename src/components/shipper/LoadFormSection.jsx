import React from 'react';

export default function LoadFormSection({ title, description, icon: Icon, children }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-[#F97316]/10 text-[#F97316] flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <div>
          <h3 className="text-base font-extrabold text-[#1E293B]">{title}</h3>
          {description && (
            <p className="text-xs text-slate-500 font-medium mt-0.5">{description}</p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </section>
  );
}
