import React from 'react';
import { Truck, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import KpiCard from '../shipper/KpiCard';
import { formatINR, formatIndianNumber } from '../../utils/finance';

export default function DriverKpiCards({
  totalTrips = 0,
  completedTrips = 0,
  pendingTrips = 0,
  totalEarningsINR = 0,
  hasRealData = false,
}) {
  const completionRate =
    totalTrips > 0 ? `${Math.round((completedTrips / totalTrips) * 100)}% done` : undefined;

  const cards = [
    {
      id: 'total-trips',
      title: 'Total Trips',
      value: formatIndianNumber(totalTrips),
      subtitle: hasRealData ? 'Assigned in your account' : 'All scheduled & past dispatches',
      icon: Truck,
      accentClass: 'bg-slate-100 text-[#1E293B]',
    },
    {
      id: 'completed-trips',
      title: 'Completed Trips',
      value: formatIndianNumber(completedTrips),
      subtitle: 'POD verified deliveries',
      icon: CheckCircle2,
      trend: completionRate,
      accentClass: 'bg-emerald-50 text-[#16A34A]',
    },
    {
      id: 'pending-trips',
      title: 'Pending Trips',
      value: formatIndianNumber(pendingTrips),
      subtitle: 'Assigned, picked up, or in transit',
      icon: Clock,
      accentClass: 'bg-orange-50 text-[#F97316]',
    },
    {
      id: 'total-earnings',
      title: 'Total Earnings',
      value: formatINR(totalEarningsINR),
      subtitle: hasRealData ? 'Verified trip payouts' : 'Gross trip freight payouts',
      icon: IndianRupee,
      accentClass: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <section
      aria-label="Driver KPI overview"
      data-testid="driver-kpi-grid"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {cards.map((card) => (
        <div key={card.id} data-testid={`driver-kpi-${card.id}`}>
          <KpiCard
            title={card.title}
            value={card.value}
            subtitle={card.subtitle}
            icon={card.icon}
            trend={card.trend}
            accentClass={card.accentClass}
          />
        </div>
      ))}
    </section>
  );
}
