import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  AlertTriangle,
  Truck,
  Users,
  Shield,
} from 'lucide-react';
import { formatINR } from '../../utils/finance';

export const DEFAULT_SUBSCRIPTION_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 0,
    yearlyPrice: 0,
    limits: { vehicles: 5, drivers: 5, staff: 2 },
    features: [
      'Basic company dashboard',
      'Up to 5 registered vehicles',
      'Basic booking management',
      'Standard support',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    monthlyPrice: 2499,
    yearlyPrice: 24990,
    limits: { vehicles: 25, drivers: 30, staff: 10 },
    features: [
      'Up to 25 registered vehicles',
      'Driver roster & safety analytics',
      'Bulk booking allocation',
      'Reports & CSV export',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: 6999,
    yearlyPrice: 69990,
    limits: { vehicles: 100, drivers: 120, staff: 50 },
    features: [
      'Up to 100 registered vehicles',
      'Multi-user staff & role matrix',
      'GST billing & e-POD workflows',
      'Configurable usage limits',
    ],
  },
];

export default function SubscriptionPlansView({
  plans = DEFAULT_SUBSCRIPTION_PLANS,
  usage = { vehicles: 0, drivers: 0, staff: 1 },
}) {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [currentPlanId, setCurrentPlanId] = useState('starter');
  const [status, setStatus] = useState('Active');
  const [confirmPlan, setConfirmPlan] = useState(null);

  const currentPlan =
    plans.find((p) => p.id === currentPlanId) || plans[0];

  const handleConfirmChange = () => {
    if (!confirmPlan) return;
    setCurrentPlanId(confirmPlan.id);
    setStatus('Active');
    setConfirmPlan(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Subscription & Plans
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage your company plan, monitor usage against limits, and review billing cycles.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-[#1E293B] text-white'
                : 'text-slate-600'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              billingCycle === 'yearly'
                ? 'bg-[#1E293B] text-white'
                : 'text-slate-600'
            }`}
          >
            Yearly
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
        <AlertTriangle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
        <span>
          Payment gateway checkout is not configured in this environment. Plan
          changes below update local preview state only.
        </span>
      </div>

      {/* Current Plan & Usage */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Current Subscription
            </p>
            <h3 className="text-lg font-extrabold text-[#1E293B]">
              {currentPlan.name} Plan ({billingCycle})
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {status}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
            <p className="font-bold text-slate-500 flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Vehicles</span>
            </p>
            <p className="text-sm font-extrabold text-[#1E293B]">
              {usage.vehicles} / {currentPlan.limits.vehicles}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
            <p className="font-bold text-slate-500 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Drivers</span>
            </p>
            <p className="text-sm font-extrabold text-[#1E293B]">
              {usage.drivers} / {currentPlan.limits.drivers}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
            <p className="font-bold text-slate-500 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Staff Accounts</span>
            </p>
            <p className="text-sm font-extrabold text-[#1E293B]">
              {usage.staff} / {currentPlan.limits.staff}
            </p>
          </div>
        </div>
      </section>

      {/* Plans Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlanId;
          const price =
            billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
          return (
            <article
              key={plan.id}
              className={`bg-white rounded-2xl border p-6 shadow-xs flex flex-col justify-between gap-5 ${
                isCurrent
                  ? 'border-[#F97316] ring-2 ring-[#F97316]/15'
                  : 'border-slate-200/90'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-[#1E293B]">
                    {plan.name}
                  </h3>
                  {isCurrent && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F97316] text-white">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-2xl font-extrabold text-[#1E293B]">
                  {price === 0 ? 'Free' : formatINR(price)}
                  {price > 0 && (
                    <span className="text-xs font-medium text-slate-500">
                      /{billingCycle === 'yearly' ? 'yr' : 'mo'}
                    </span>
                  )}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 pt-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => setConfirmPlan(plan)}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  isCurrent
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-[#1E293B] hover:bg-slate-800 text-white cursor-pointer'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{isCurrent ? 'Active Plan' : `Switch to ${plan.name}`}</span>
              </button>
            </article>
          );
        })}
      </section>

      {confirmPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Switch to {confirmPlan.name}?
            </h3>
            <p className="text-xs text-slate-600">
              Updates your local preview plan to{' '}
              <strong>{confirmPlan.name}</strong> ({billingCycle}).
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmPlan(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmChange}
                className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
