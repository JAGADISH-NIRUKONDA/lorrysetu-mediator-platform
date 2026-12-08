import React from 'react';
import {
  PlusCircle,
  Package,
  Truck,
  History,
  ArrowRight,
} from 'lucide-react';

const QUICK_ACTION_ITEMS = [
  {
    id: 'post_load',
    title: 'Post New Load',
    description: 'Create a new freight requirement and get carrier quotes.',
    icon: PlusCircle,
    accent: 'bg-[#F97316]/10 text-[#F97316]',
  },
  {
    id: 'my_loads',
    title: 'View My Loads',
    description: 'Review posted loads, bids, and mediator assignments.',
    icon: Package,
    accent: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'shipments',
    title: 'Track Shipment',
    description: 'Check live transit status and delivery milestones.',
    icon: Truck,
    accent: 'bg-emerald-50 text-emerald-700',
  },
  {
    id: 'payments',
    title: 'View Booking History',
    description: 'Inspect past bookings, settlements, and invoices.',
    icon: History,
    accent: 'bg-slate-100 text-[#1E293B]',
  },
];

export default function QuickActions({ onNavigate }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-[#1E293B]">
          Quick Actions
        </h3>
        <span className="text-xs font-medium text-slate-500">
          Jump directly to key workflows
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {QUICK_ACTION_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate && onNavigate(item.id)}
              className="group text-left bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-[#F97316]/50 transition-all duration-200 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3.5 ${item.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-extrabold text-[#1E293B] group-hover:text-[#F97316] transition-colors">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1E293B] group-hover:text-[#F97316] transition-colors">
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
