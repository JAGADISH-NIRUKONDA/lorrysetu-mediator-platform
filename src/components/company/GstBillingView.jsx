import React, { useMemo, useState } from 'react';
import {
  FileText,
  IndianRupee,
  CheckCircle2,
  Clock,
  PlusCircle,
  Printer,
  AlertTriangle,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';
import { formatINR } from '../../utils/finance';

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export default function GstBillingView({ currentUser, initialInvoices = [] }) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [invoices, setInvoices] = useState(() =>
    initialInvoices.map((inv) => ({ ...inv, companyId: inv.companyId || companyId }))
  );

  const [legalName, setLegalName] = useState(currentUser?.fullName || '');
  const [gstin, setGstin] = useState('');
  const [invoicePrefix, setInvoicePrefix] = useState('LS-INV');

  const [customerName, setCustomerName] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [description, setDescription] = useState('Freight Transport Services');
  const [qty, setQty] = useState(1);
  const [unitPrice, setUnitPrice] = useState('');
  const [gstRate, setGstRate] = useState(5);
  const [supplyType, setSupplyType] = useState('intra'); // intra = CGST+SGST, inter = IGST
  const [error, setError] = useState('');

  const taxableValue = (Number(qty) || 0) * (Number(unitPrice) || 0);
  const taxAmount = Math.round(taxableValue * (Number(gstRate) / 100) * 100) / 100;
  const totalAmount = taxableValue + taxAmount;

  const metrics = useMemo(() => {
    const totalInvoiced = invoices.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
    const totalGst = invoices.reduce((s, i) => s + (Number(i.taxAmount) || 0), 0);
    const paidCount = invoices.filter((i) => i.status === 'Paid').length;
    const pendingCount = invoices.filter((i) => i.status === 'Issued' || i.status === 'Draft').length;
    return { totalInvoiced, totalGst, paidCount, pendingCount };
  }, [invoices]);

  const handleCreateInvoice = (status) => (e) => {
    e.preventDefault();
    if (gstin.trim() && !GSTIN_REGEX.test(gstin.trim().toUpperCase())) {
      setError('Invalid GSTIN format (expected 15-character Indian GSTIN).');
      return;
    }
    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (!unitPrice || Number(unitPrice) <= 0) {
      setError('Enter a valid positive unit price.');
      return;
    }
    setError('');

    const seq = String(invoices.length + 1).padStart(4, '0');
    setInvoices((prev) => [
      {
        id: `${invoicePrefix || 'INV'}-${seq}`,
        companyId,
        legalName: legalName.trim() || 'Transport Company',
        gstin: gstin.trim().toUpperCase() || 'Unregistered',
        customerName: customerName.trim(),
        bookingRef: bookingRef.trim() || 'N/A',
        description: description.trim(),
        taxableValue,
        gstRate: Number(gstRate),
        supplyType,
        taxAmount,
        totalAmount,
        status,
        date: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);

    setCustomerName('');
    setBookingRef('');
    setUnitPrice('');
  };

  const handleStatusChange = (id, status) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status } : inv))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
          Automated Invoice & GST Billing
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Configure company GST details, generate itemized invoices, and track billing summaries.
        </p>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CompanyKpiCard
          title="Total Invoices"
          value={invoices.length}
          icon={FileText}
        />
        <CompanyKpiCard
          title="Total Invoiced"
          value={formatINR(metrics.totalInvoiced)}
          icon={IndianRupee}
          accentClass="bg-[#F97316]/10 text-[#F97316]"
        />
        <CompanyKpiCard
          title="GST Summary"
          value={formatINR(metrics.totalGst)}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Pending / Draft"
          value={metrics.pendingCount}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-700"
        />
      </section>

      <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
        <AlertTriangle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
        <span>
          Internal billing summary only — not an officially filed GST return.
          Confirm applicable GST rates and exemptions with a qualified tax
          professional.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Create Invoice Form */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Create Invoice
          </h3>

          {error && (
            <p role="alert" className="text-xs font-bold text-rose-600">
              {error}
            </p>
          )}

          <form className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Legal Business Name
                </label>
                <input
                  type="text"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Company GSTIN (Optional)
                </label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  placeholder="15-char GSTIN"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium uppercase"
                />
              </div>
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Invoice Prefix
                </label>
                <input
                  type="text"
                  value={invoicePrefix}
                  onChange={(e) => setInvoicePrefix(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Customer Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Shipper / Company name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Booking / Shipment Ref
                </label>
                <input
                  type="text"
                  value={bookingRef}
                  onChange={(e) => setBookingRef(e.target.value)}
                  placeholder="e.g., BK-3011"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-bold text-[#1E293B] mb-1">
                  Service Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">Qty</label>
                <input
                  type="number"
                  min="1"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Unit Price (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  placeholder="28000"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Configurable GST Rate (%)
                </label>
                <select
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium bg-white"
                >
                  <option value={0}>0% (Exempt / Unregistered)</option>
                  <option value={5}>5% (GTA Standard)</option>
                  <option value={12}>12% (GTA ITC)</option>
                  <option value={18}>18%</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Place of Supply
                </label>
                <select
                  value={supplyType}
                  onChange={(e) => setSupplyType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium bg-white"
                >
                  <option value="intra">Intra-State (CGST + SGST)</option>
                  <option value="inter">Inter-State (IGST)</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Taxable Value:</span>
                <span className="font-bold">{formatINR(taxableValue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {supplyType === 'intra'
                    ? `CGST (${gstRate / 2}%) + SGST (${gstRate / 2}%):`
                    : `IGST (${gstRate}%):`}
                </span>
                <span className="font-bold">{formatINR(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm pt-1 border-t border-slate-200">
                <span className="font-extrabold text-[#1E293B]">Total:</span>
                <span className="font-extrabold text-[#F97316]">
                  {formatINR(totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCreateInvoice('Draft')}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-[#1E293B] font-bold cursor-pointer"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={handleCreateInvoice('Issued')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Issue Invoice</span>
              </button>
            </div>
          </form>
        </section>

        {/* Invoice List */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Invoices ({invoices.length})
          </h3>

          {invoices.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
              No invoices created yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs space-y-3">
              {invoices.map((inv) => (
                <div key={inv.id} className="pt-3 first:pt-0 space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-extrabold text-[#1E293B]">{inv.id}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold">
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    {inv.customerName} • {formatINR(inv.totalAmount)}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {inv.status === 'Draft' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inv.id, 'Issued')}
                        className="px-2.5 py-1 rounded-lg bg-[#F97316] text-white font-bold cursor-pointer"
                      >
                        Issue
                      </button>
                    )}
                    {inv.status === 'Issued' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(inv.id, 'Paid')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        Mark Paid
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 font-bold cursor-pointer"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
