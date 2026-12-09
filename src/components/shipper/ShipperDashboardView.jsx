import React from 'react';
import {
  PlusCircle,
  Package,
  Truck,
  Clock,
  CheckCircle2,
  CreditCard,
  LifeBuoy,
  Calendar,
  MapPin,
} from 'lucide-react';
import KpiCard from './KpiCard';
import ShipmentStatusOverview from './ShipmentStatusOverview';
import RecentLoadsSection from './RecentLoadsSection';
import QuickActions from './QuickActions';
import ShipmentActivityChart from './ShipmentActivityChart';
import RecentBookingsSection from './RecentBookingsSection';
import BookingHistoryView from './BookingHistoryView';
import ChangePasswordPage from '../ChangePasswordPage';

const SECTION_META = {
  post_load: {
    title: 'Post a New Load',
    subtitle: 'Create a freight requirement and receive verified carrier quotes. (Coming in Phase 3)',
    icon: PlusCircle,
  },
  my_loads: {
    title: 'My Loads',
    subtitle: 'Track all posted loads, active bids, and mediator assignments.',
    icon: Package,
  },
  shipments: {
    title: 'Active Shipments',
    subtitle: 'Monitor in-transit lorries, route milestones, and delivery status.',
    icon: Truck,
  },
  payments: {
    title: 'Payments & Invoices',
    subtitle: 'Review freight settlements, advance payments, and GST receipts.',
    icon: CreditCard,
  },
  support: {
    title: 'Mediator Support',
    subtitle: 'Reach your assigned LorrySetu coordinator for dispatch or dispute help.',
    icon: LifeBuoy,
  },
};

export default function ShipperDashboardView({
  activeNav,
  onNavChange,
  currentUser,
  lang = 'en',
  offersCount = 0,
  visitsCount = 0,
  loads = [],
  bookings = [],
}) {
  if (activeNav === 'account_settings') {
    return (
      <ChangePasswordPage
        lang={lang}
        currentUser={currentUser}
        onBack={() => onNavChange && onNavChange('dashboard')}
        onCancel={() => onNavChange && onNavChange('dashboard')}
      />
    );
  }

  if (activeNav === 'bookings') {
    return <BookingHistoryView currentUser={currentUser} bookings={bookings} />;
  }

  if (activeNav === 'dashboard') {
    const todayLabel = new Date().toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const totalLoads = loads.length;
    const activeShipments = loads.filter((l) => l.status === 'In Transit').length;
    const pendingBookings =
      loads.filter((l) => l.status === 'Pending').length + offersCount + visitsCount;
    const deliveredShipments = loads.filter((l) => l.status === 'Delivered').length;

    const statusCounts = {
      pending: loads.filter((l) => l.status === 'Pending').length + offersCount,
      confirmed: loads.filter((l) => l.status === 'Confirmed').length + visitsCount,
      inTransit: activeShipments,
      delivered: deliveredShipments,
      cancelled: loads.filter((l) => l.status === 'Cancelled').length,
    };

    return (
      <div className="space-y-6">
        {/* Welcome Section */}
        <section className="rounded-2xl bg-[#1E293B] text-white p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200">
                <Calendar className="w-3.5 h-3.5 text-[#F97316]" />
                {todayLabel}
              </span>
              {currentUser?.fullName && (
                <span className="text-slate-300">
                  Signed in as <strong className="text-white">{currentUser.fullName}</strong>
                </span>
              )}
              <button
                type="button"
                onClick={() => onNavChange && onNavChange('account_settings')}
                data-testid="shipper-account-settings-btn"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-[#F97316] border border-slate-700 hover:border-[#F97316] text-slate-200 hover:text-white transition-colors cursor-pointer"
              >
                Account Settings
              </button>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome back, Shipper!
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              Here&apos;s an overview of your freight operations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavChange('post_load')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post New Load</span>
            </button>

            <button
              type="button"
              onClick={() => onNavChange('shipments')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#F97316]" />
              <span>Track Shipment</span>
            </button>
          </div>
        </section>

        {/* KPI Summary Cards */}
        <section
          aria-label="Key performance indicators"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          <KpiCard
            title="Total Loads"
            value={totalLoads}
            subtitle="Total number of loads posted"
            icon={Package}
            accentClass="bg-[#F97316]/10 text-[#F97316]"
          />
          <KpiCard
            title="Active Shipments"
            value={activeShipments}
            subtitle="Shipments currently in transit"
            icon={Truck}
            accentClass="bg-sky-50 text-sky-700"
          />
          <KpiCard
            title="Pending Bookings"
            value={pendingBookings}
            subtitle="Bookings awaiting confirmation"
            icon={Clock}
            accentClass="bg-amber-50 text-amber-700"
          />
          <KpiCard
            title="Delivered Shipments"
            value={deliveredShipments}
            subtitle="Successfully delivered shipments"
            icon={CheckCircle2}
            accentClass="bg-emerald-50 text-emerald-700"
          />
        </section>

        {/* Shipment Status Overview + Analytics Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ShipmentStatusOverview statusCounts={statusCounts} />
          <ShipmentActivityChart />
        </div>

        {/* Recent Loads & Recent Bookings */}
        <RecentLoadsSection
          loads={loads.slice(0, 5)}
          onViewDetails={() => onNavChange('my_loads')}
          onPostLoad={() => onNavChange('post_load')}
          onViewAllLoads={() => onNavChange('my_loads')}
        />

        <RecentBookingsSection
          bookings={bookings}
          onViewAllBookings={() => onNavChange('bookings')}
        />

        {/* Quick Actions */}
        <QuickActions onNavigate={onNavChange} />
      </div>
    );
  }

  const meta = SECTION_META[activeNav] || SECTION_META.my_loads;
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
          <div className="pt-3">
            <button
              type="button"
              onClick={() => onNavChange('dashboard')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
