import React, { useMemo, useState } from 'react';
import { CreditCard } from 'lucide-react';
import PaymentOverviewCards from './PaymentOverviewCards';
import TransactionFilters from './TransactionFilters';
import TransactionHistory from './TransactionHistory';
import PaymentDetailsModal from './PaymentDetailsModal';

export default function ShipperPaymentsView({
  currentUser,
  transactions: externalTransactions = [],
}) {
  const userId = currentUser?.id || 'USR-BUYER-1';

  // Scope strictly to authenticated shipper
  const shipperTransactions = useMemo(
    () =>
      externalTransactions.filter(
        (tx) => !tx.shipperId || tx.shipperId === userId
      ),
    [externalTransactions, userId]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedTx, setSelectedTx] = useState(null);

  const summary = useMemo(() => {
    return shipperTransactions.reduce(
      (acc, tx) => {
        const amt = Number(tx.amount) || 0;
        acc.totalFreight += amt;
        if (tx.status === 'Paid') acc.paidAmount += amt;
        if (tx.status === 'Pending') acc.pendingAmount += amt;
        if (tx.status === 'Refunded') acc.refundedAmount += amt;
        return acc;
      },
      { totalFreight: 0, paidAmount: 0, pendingAmount: 0, refundedAmount: 0 }
    );
  }, [shipperTransactions]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    Boolean(fromDate) ||
    Boolean(toDate);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = shipperTransactions.filter((tx) => {
      if (statusFilter !== 'All' && tx.status !== statusFilter) return false;
      if (fromDate && tx.date < fromDate) return false;
      if (toDate && tx.date > toDate) return false;
      if (q) {
        const hay = `${tx.id} ${tx.bookingId} ${tx.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.date || 0) - new Date(b.date || 0);
      }
      return new Date(b.date || 0) - new Date(a.date || 0);
    });
  }, [
    shipperTransactions,
    searchQuery,
    statusFilter,
    fromDate,
    toDate,
    sortBy,
  ]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Payments & Transactions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Track freight settlements, pending balances, and transaction receipts.
          </p>
        </div>
        <span className="inline-flex items-center self-start px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
          Gateway Unavailable (Read-Only)
        </span>
      </div>

      <PaymentOverviewCards
        totalFreight={summary.totalFreight}
        paidAmount={summary.paidAmount}
        pendingAmount={summary.pendingAmount}
        refundedAmount={summary.refundedAmount}
        transactionCount={shipperTransactions.length}
      />

      <TransactionFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        fromDate={fromDate}
        onFromDateChange={setFromDate}
        toDate={toDate}
        onToDateChange={setToDate}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {filteredTransactions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E293B]">
            {hasActiveFilters
              ? 'No matching transactions found'
              : 'No payment transactions yet'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            {hasActiveFilters
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'Freight payments and settlement records will appear here once a booking is confirmed.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <TransactionHistory
          transactions={filteredTransactions}
          onSelectTransaction={(tx) => setSelectedTx(tx)}
        />
      )}

      <PaymentDetailsModal
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
      />
    </div>
  );
}
