import React, { useMemo, useState } from 'react';
import {
  Shield,
  Users,
  Building2,
  FileText,
  Activity,
  Search,
  CheckCircle2,
  XCircle,
  Download,
  AlertTriangle,
} from 'lucide-react';

const TABS = [
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'companies', label: 'Company Verification', icon: Building2 },
  { id: 'audit', label: 'Audit Logs', icon: FileText },
  { id: 'health', label: 'Platform Health', icon: Activity },
];

export default function AdvancedAdminView({
  currentUser,
  initialUsers = [],
  initialCompanies = [],
  initialAuditLogs = [],
}) {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState(initialUsers);
  const [companies, setCompanies] = useState(initialCompanies);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);

  const [userSearch, setUserSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [error, setError] = useState('');

  const appendAudit = (action, targetEntity, targetId, reason = '') => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now().toString().slice(-5)}`,
        actorId: currentUser?.id || 'ADMIN',
        actorRole: currentUser?.role || 'mediator',
        action,
        targetEntity,
        targetId,
        reason,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleToggleUserStatus = (user) => {
    if (user.id === currentUser?.id) {
      setError('Self-lockout prevented: you cannot suspend your own account.');
      return;
    }
    setError('');
    const nextStatus = user.status === 'Suspended' ? 'Active' : 'Suspended';
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );
    appendAudit(`USER_${nextStatus.toUpperCase()}`, 'User', user.id);
  };

  const handleCompanyDecision = (company, decision) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === company.id ? { ...c, status: decision } : c))
    );
    appendAudit(`COMPANY_${decision.toUpperCase()}`, 'Company', company.id);
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (!q) return true;
      return `${u.fullName || ''} ${u.email || ''} ${u.role || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [users, userSearch]);

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((a) => {
      if (!q) return true;
      return `${a.action} ${a.targetEntity} ${a.targetId} ${a.actorId}`
        .toLowerCase()
        .includes(q);
    });
  }, [auditLogs, auditSearch]);

  const handleExportAuditCsv = () => {
    const header = 'EventID,ActorID,ActorRole,Action,TargetEntity,TargetID,Timestamp\n';
    const rows = filteredAudit
      .map(
        (a) =>
          `${a.id},${a.actorId},${a.actorRole},${a.action},${a.targetEntity},${a.targetId},${a.timestamp}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lorrysetu-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#F97316]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Advanced Admin Control & Monitoring
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage platform users, company verifications, append-only audit logs, and service health.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-bold uppercase text-slate-500">Users</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#1E293B]">{users.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-bold uppercase text-slate-500">Companies</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#1E293B]">{companies.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-bold uppercase text-slate-500">Audit Events</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#F97316]">{auditLogs.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-bold uppercase text-slate-500">Backend Health</p>
          <p className="mt-1.5 text-sm font-extrabold text-amber-700">Unavailable</p>
        </div>
      </section>

      {/* Tabs */}
      <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1E293B] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#1E293B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'users' && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
            />
          </div>
          {filteredUsers.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No users found.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {filteredUsers.map((u) => (
                <div key={u.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1E293B]">
                      {u.fullName} ({u.role})
                    </p>
                    <p className="text-slate-500">{u.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleUserStatus(u)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold cursor-pointer"
                  >
                    {u.status === 'Suspended' ? 'Restore' : 'Suspend'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'companies' && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          {companies.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No pending company verifications.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {companies.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1E293B]">{c.name}</p>
                    <p className="text-slate-500">Status: {c.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCompanyDecision(c, 'Approved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCompanyDecision(c, 'Rejected')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 font-bold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'audit' && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Filter audit logs..."
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
            />
            <button
              type="button"
              onClick={handleExportAuditCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F97316] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
          {filteredAudit.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No audit events recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {filteredAudit.map((a) => (
                <div key={a.id} className="py-2.5 flex justify-between gap-2">
                  <span className="font-bold text-[#1E293B]">
                    {a.action} • {a.targetEntity} ({a.targetId})
                  </span>
                  <span className="text-slate-400">{a.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'health' && (
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs text-xs text-slate-600 space-y-2">
          <h3 className="text-sm font-extrabold text-[#1E293B]">
            Platform Health Monitoring
          </h3>
          <p>
            Backend health check endpoints, database connectivity probes, and
            API latency instrumentation are not configured in this frontend-only
            environment.
          </p>
        </section>
      )}
    </div>
  );
}
