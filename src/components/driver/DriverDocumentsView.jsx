import React, { useMemo, useState } from 'react';
import {
  FileCheck2,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const DEFAULT_DOCUMENTS = [
  {
    id: 'DOC-DL',
    title: 'Heavy Motor Vehicle Driving License',
    docNumber: 'AP16 20180049281',
    category: 'Driver',
    daysRemaining: 420,
    expiryLabel: 'Feb 2028',
  },
  {
    id: 'DOC-RC',
    title: 'Vehicle Registration Certificate (RC)',
    docNumber: 'AP 16 TZ 4825',
    category: 'Vehicle',
    daysRemaining: 810,
    expiryLabel: 'Mar 2029',
  },
  {
    id: 'DOC-INS',
    title: 'Commercial Goods Carrier Insurance',
    docNumber: 'NIA-2026-88412',
    category: 'Vehicle',
    daysRemaining: 19,
    expiryLabel: '28 Dec 2026',
  },
  {
    id: 'DOC-PUC',
    title: 'Pollution Under Control (PUC)',
    docNumber: 'PUC-AP-99301',
    category: 'Compliance',
    daysRemaining: -4,
    expiryLabel: 'Expired 4 days ago',
  },
  {
    id: 'DOC-FIT',
    title: 'Fitness Certificate (Form 38)',
    docNumber: 'FC-VJA-7712',
    category: 'Vehicle',
    daysRemaining: 145,
    expiryLabel: 'May 2027',
  },
];

function getStatus(daysRemaining) {
  const days = Number(daysRemaining);
  if (Number.isNaN(days) || days < 0) return 'Expired';
  if (days <= 30) return 'Expiring Soon';
  return 'Valid';
}

const BADGE_STYLE = {
  Valid: {
    cls: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    icon: CheckCircle2,
  },
  'Expiring Soon': {
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: AlertTriangle,
  },
  Expired: {
    cls: 'bg-red-50 text-red-600 border-red-200',
    icon: ShieldAlert,
  },
};

export default function DriverDocumentsView({ documents: externalDocs }) {
  const [localDocs, setLocalDocs] = useState(DEFAULT_DOCUMENTS);
  const [filter, setFilter] = useState('all');
  const [renewalRequestedIds, setRenewalRequestedIds] = useState({});

  const docs = externalDocs || localDocs;

  const summary = useMemo(() => {
    let valid = 0;
    let expiring = 0;
    let expired = 0;
    docs.forEach((doc) => {
      const st = getStatus(doc.daysRemaining);
      if (st === 'Valid') valid += 1;
      else if (st === 'Expiring Soon') expiring += 1;
      else expired += 1;
    });
    return { valid, expiring, expired };
  }, [docs]);

  const visibleDocs = useMemo(() => {
    return docs.filter((doc) => {
      const st = getStatus(doc.daysRemaining);
      if (filter === 'action') return st !== 'Valid';
      if (filter === 'valid') return st === 'Valid';
      return true;
    });
  }, [docs, filter]);

  const handleRequestRenewal = (docId) => {
    setRenewalRequestedIds((prev) => ({ ...prev, [docId]: true }));
    if (!externalDocs) {
      setLocalDocs((prev) =>
        prev.map((d) =>
          d.id === docId
            ? { ...d, renewalRequested: true }
            : d
        )
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Valid Documents
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#16A34A]">
            {summary.valid}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">Active & highway compliant</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Expiring Within 30 Days
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-amber-600">
            {summary.expiring}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">Schedule renewal early</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Expired / Urgent
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-red-600">
            {summary.expired}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">Requires immediate update</p>
        </div>
      </section>

      {/* Compliance List */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#F97316]" />
            <span>Driver & Vehicle Compliance Vault</span>
          </h2>

          <div className="flex items-center gap-2" role="tablist" aria-label="Document filter">
            {[
              { id: 'all', label: `All (${docs.length})` },
              { id: 'action', label: `Action Needed (${summary.expiring + summary.expired})` },
              { id: 'valid', label: `Valid (${summary.valid})` },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E293B] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {visibleDocs.map((doc) => {
            const status = getStatus(doc.daysRemaining);
            const badge = BADGE_STYLE[status];
            const BadgeIcon = badge.icon;
            const requested = Boolean(renewalRequestedIds[doc.id] || doc.renewalRequested);

            return (
              <div
                key={doc.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${badge.cls}`}
                    >
                      <BadgeIcon className="w-3.5 h-3.5" />
                      {status}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-bold">
                      {doc.category}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-[#1E293B]">{doc.title}</h3>
                  <p className="text-xs font-semibold text-slate-500">
                    Doc No: <span className="text-[#1E293B]">{doc.docNumber}</span> • Expiry:{' '}
                    {doc.expiryLabel}
                  </p>
                </div>

                {status !== 'Valid' && (
                  <button
                    type="button"
                    disabled={requested}
                    onClick={() => handleRequestRenewal(doc.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition-colors shrink-0 ${
                      requested
                        ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200 cursor-default'
                        : 'bg-[#F97316] hover:bg-[#EA580C] text-white cursor-pointer'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{requested ? 'Renewal Requested' : 'Request Renewal'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
