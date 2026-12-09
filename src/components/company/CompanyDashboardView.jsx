import React from 'react';
import {
  Truck,
  Users,
  ClipboardList,
  CheckCircle2,
  IndianRupee,
  Calendar,
  Activity,
  Building2,
  Shield,
  Layers,
  BarChart3,
  Settings,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import FleetManagementView from './FleetManagementView';
import { formatINR } from '../../utils/finance';

const PLACEHOLDER_META = {
  fleet: {
    title: 'Fleet Management',
    subtitle: 'Manage company trucks, inspection status, and availability.',
    icon: Truck,
  },
  drivers: {
    title: 'Driver Management',
    subtitle: 'Assign verified drivers and track license compliance.',
    icon: Users,
  },
  staff: {
    title: 'Staff & Roles',
    subtitle: 'Configure dispatcher and operations team permissions.',
    icon: Shield,
  },
  bookings: {
    title: 'Booking Management',
    subtitle: 'Review incoming shipper load requests and active bookings.',
    icon: ClipboardList,
  },
  allocation: {
    title: 'Bulk Allocation',
    subtitle: 'Allocate multiple fleet vehicles to high-volume contracts.',
    icon: Layers,
  },
  earnings: {
    title: 'Company Earnings',
    subtitle: 'Track freight settlements, payouts, and mediator commissions.',
    icon: IndianRupee,
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Analyze fleet utilization, route performance, and revenue.',
    icon: BarChart3,
  },
  settings: {
    title: 'Company Settings',
    subtitle: 'Update company profile, GST details, and notification preferences.',
    icon: Settings,
  },
};

export default function CompanyDashboardView({
  activeNav,
  onNavChange,
  currentUser,
  trucks = [],
  bookings = [],
  drivers = [],
  earningsINR = 0,
}) {
  if (activeNav === 'fleet') {
    return (
      <FleetManagementView
        currentUser={currentUser}
        initialTrucks={trucks}
      />
    );
  }

  if (activeNav === 'overview') {
    const totalTrucks = trucks.length;
    const availableTrucks = trucks.filter((t) => t.verified !== false).length;
    const activeDrivers = drivers.length;
    const totalBookings = bookings.length;
    const activeBookings = bookings.filter(
      (b) => b.status === 'Confirmed' || b.status === 'In Transit'
    ).length;
    const completedDeliveries = bookings.filter(
      (b) => b.status === 'Delivered' || b.status === 'Completed'
    ).length;

    return (
      <div className="space-y-6">
        {/* Welcome Header */}
        <section className="rounded-2xl bg-[#1E293B] text-white p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#F97316]/20 text-orange-300 border border-[#F97316]/40">
              <Building2 className="w-3.5 h-3.5" />
              Company Operational Overview
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {currentUser?.fullName || 'Transport Company'}
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Monitor your fleet availability, active bookings, driver assignments, and company earnings from one central workspace.
            </p>
          </div>
        </section>

        {/* 7 KPI Summary Cards */}
        <section
          aria-label="Company key performance indicators"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <CompanyKpiCard
            title="Total Trucks"
            value={totalTrucks}
            subtitle="Registered fleet vehicles"
            icon={Truck}
            accentClass="bg-[#F97316]/10 text-[#F97316]"
          />
          <CompanyKpiCard
            title="Available Trucks"
            value={availableTrucks}
            subtitle="Ready for dispatch"
            icon={Truck}
            accentClass="bg-emerald-50 text-emerald-700"
          />
          <CompanyKpiCard
            title="Active Drivers"
            value={activeDrivers}
            subtitle="Verified on-duty drivers"
            icon={Users}
            accentClass="bg-sky-50 text-sky-700"
          />
          <CompanyKpiCard
            title="Total Bookings"
            value={totalBookings}
            subtitle="All company bookings"
            icon={ClipboardList}
            accentClass="bg-slate-100 text-[#1E293B]"
          />
          <CompanyKpiCard
            title="Active Bookings"
            value={activeBookings}
            subtitle="Confirmed or in transit"
            icon={Activity}
            accentClass="bg-amber-50 text-amber-700"
          />
          <CompanyKpiCard
            title="Completed Deliveries"
            value={completedDeliveries}
            subtitle="Successfully delivered"
            icon={CheckCircle2}
            accentClass="bg-emerald-50 text-emerald-700"
          />
          <CompanyKpiCard
            title="Company Earnings"
            value={formatINR(earningsINR)}
            subtitle="Recorded settlements"
            icon={IndianRupee}
            accentClass="bg-[#F97316]/10 text-[#F97316]"
          />
        </section>

        {/* Operational Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Recent Booking Activity
            </h3>
            {bookings.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
                No booking activity recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 text-sm">
                {bookings.slice(0, 4).map((b) => (
                  <div key={b.id} className="py-2.5 flex justify-between gap-2">
                    <span className="font-bold text-[#1E293B]">{b.id}</span>
                    <span className="text-xs text-slate-500">{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Fleet Availability Summary
            </h3>
            {trucks.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
                No fleet vehicles registered yet.
              </p>
            ) : (
              <p className="text-xs text-slate-600">
                {availableTrucks} of {totalTrucks} trucks available for dispatch.
              </p>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Recent Shipment Activity
            </h3>
            <p className="text-xs text-slate-500 py-6 text-center rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
              No active shipment updates available.
            </p>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E293B]">
                Upcoming Deliveries
              </h3>
              <Calendar className="w-4 h-4 text-[#F97316]" />
            </div>
            <p className="text-xs text-slate-500 py-6 text-center rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
              No upcoming deliveries scheduled.
            </p>
          </section>
        </div>
      </div>
    );
  }

  const meta = PLACEHOLDER_META[activeNav] || PLACEHOLDER_META.fleet;
  const Icon = meta.icon;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#F97316]/10 text-[#F97316] flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-extrabold text-[#1E293B]">{meta.title}</h2>
          <p className="text-sm text-slate-600">{meta.subtitle}</p>
          <p className="text-xs text-slate-400">
            This module will be implemented in a subsequent feature phase.
          </p>
          <div className="pt-3">
            <button
              type="button"
              onClick={() => onNavChange('overview')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Back to Overview</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
