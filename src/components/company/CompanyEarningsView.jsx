import React, { useMemo, useState } from 'react';
import {
  IndianRupee,
  CheckCircle2,
  Clock,
  Wallet,
  TrendingDown,
  TrendingUp,
  PlusCircle,
  Search,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import { formatINR } from '../../utils/finance';

const EXPENSE_CATEGORIES = [
  'Fuel',
  'Maintenance',
  'Driver payments',
  'Tolls',
  'Insurance',
  'Other operational costs',
];

export default function CompanyEarningsView({
  currentUser,
  initialTransactions = [],
  initialExpenses = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';

  const companyTx = useMemo(
    () =>
      initialTransactions.filter(
        (t) => !t.companyId || t.companyId === companyId
      ),
    [initialTransactions, companyId]
  );

  const [expenses, setExpenses] = useState(() =>
    initialExpenses.filter((e) => !e.companyId || e.companyId === companyId)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [expCategory, setExpCategory] = useState('Fuel');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState('');
  const [expError, setExpError] = useState('');

  const metrics = useMemo(() => {
    const grossRevenue = companyTx.reduce(
      (sum, t) => sum + (Number(t.amount) || 0),
      0
    );
    const receivedPayments = companyTx
      .filter((t) => t.status === 'Successful' || t.status === 'Paid')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const pendingPayments = companyTx
      .filter((t) => t.status === 'Pending' || t.status === 'Processing')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const totalExpenses = expenses.reduce(
      (sum, e) => sum + (Number(e.amount) || 0),
      0
    );
    const netEarnings = receivedPayments - totalExpenses;
    return {
      grossRevenue,
      receivedPayments,
      pendingPayments,
      totalExpenses,
      netEarnings,
    };
  }, [companyTx, expenses]);

  const filteredTx = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyTx.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (q) {
        const hay = `${t.id} ${t.bookingId || ''} ${t.payerName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companyTx, searchQuery, statusFilter]);

  const handleAddExpense = (e) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expDesc.trim()) {
      setExpError('Expense description is required.');
      return;
    }
    if (!expAmount || Number.isNaN(amt) || amt <= 0) {
      setExpError('Enter a valid positive expense amount.');
      return;
    }
    setExpenses((prev) => [
      {
        id: `EXP-${Date.now().toString().slice(-4)}`,
        companyId,
        category: expCategory,
        description: expDesc.trim(),
        amount: amt,
        date: expDate || new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    setExpDesc('');
    setExpAmount('');
    setExpDate('');
    setExpError('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
          Company Earnings & Financial Dashboard
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Monitor gross booking revenue, received settlements, operational expenses, and net earnings.
        </p>
      </div>

      {/* 6 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <CompanyKpiCard
          title="Total Revenue"
          value={formatINR(metrics.grossRevenue)}
          icon={IndianRupee}
        />
        <CompanyKpiCard
          title="Received"
          value={formatINR(metrics.receivedPayments)}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Pending"
          value={formatINR(metrics.pendingPayments)}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-700"
        />
        <CompanyKpiCard
          title="Total Expenses"
          value={formatINR(metrics.totalExpenses)}
          icon={TrendingDown}
          accentClass="bg-rose-50 text-rose-600"
        />
        <CompanyKpiCard
          title="Net Earnings"
          value={formatINR(metrics.netEarnings)}
          icon={TrendingUp}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
        <CompanyKpiCard
          title="Transactions"
          value={companyTx.length}
          icon={Wallet}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Transactions */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Transaction History
            </h3>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID or booking..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs font-medium text-[#1E293B]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] bg-white"
              >
                <option value="All">All</option>
                <option value="Successful">Successful</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          {filteredTx.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
              No financial transactions recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {filteredTx.map((t) => (
                <div key={t.id} className="py-3 flex justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1E293B]">
                      {t.id} • {t.bookingId}
                    </p>
                    <p className="text-slate-500">{t.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[#1E293B]">
                      {formatINR(t.amount)}
                    </p>
                    <p className="text-slate-500">{t.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Record Expense */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Record Operational Expense
          </h3>

          {expError && (
            <p className="text-xs font-bold text-rose-600">{expError}</p>
          )}

          <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B] bg-white"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="Expense description..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
            />

            <input
              type="number"
              min="1"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder="Amount (INR)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
            />

            <input
              type="date"
              value={expDate}
              onChange={(e) => setExpDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Expense</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
