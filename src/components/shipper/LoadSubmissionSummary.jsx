import React from 'react';
import { MapPin, Truck, Calendar, IndianRupee, Package } from 'lucide-react';

export default function LoadSubmissionSummary({ formData }) {
  const rows = [
    {
      icon: MapPin,
      label: 'Route',
      value:
        formData.pickupLocation && formData.deliveryLocation
          ? `${formData.pickupLocation} → ${formData.deliveryLocation}`
          : 'Not specified',
    },
    {
      icon: Package,
      label: 'Material & Weight',
      value: formData.material
        ? `${formData.material}${formData.weightTons ? ` (${formData.weightTons} Tons)` : ''}`
        : 'Not specified',
    },
    {
      icon: Truck,
      label: 'Truck & Capacity',
      value: formData.truckType
        ? `${formData.truckType}${formData.requiredCapacity ? ` • ${formData.requiredCapacity}` : ''}`
        : 'Not specified',
    },
    {
      icon: Calendar,
      label: 'Schedule',
      value:
        formData.pickupDate && formData.deliveryDate
          ? `${formData.pickupDate} to ${formData.deliveryDate}`
          : formData.pickupDate || 'Not specified',
    },
    {
      icon: IndianRupee,
      label: 'Expected Budget',
      value: formData.budgetAmount
        ? `₹${Number(formData.budgetAmount).toLocaleString('en-IN')}`
        : 'Not specified',
    },
  ];

  return (
    <aside className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4 lg:sticky lg:top-24">
      <div>
        <h3 className="text-base font-extrabold text-[#1E293B]">Load Summary</h3>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Review key details before submitting
        </p>
      </div>

      <div className="space-y-3 pt-1">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-start gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/70"
            >
              <Icon className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {row.label}
                </p>
                <p className="text-xs font-bold text-[#1E293B] mt-0.5 break-words">
                  {row.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
