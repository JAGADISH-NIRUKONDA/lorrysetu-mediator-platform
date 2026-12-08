import React, { useState } from 'react';
import { LifeBuoy, Info } from 'lucide-react';
import SupportFAQ from './SupportFAQ';
import SupportRequestForm from './SupportRequestForm';

export default function ShipperSupportView() {
  const [requests, setRequests] = useState([]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Help & Support Center
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Find answers to common questions or send a request to the Mediator Desk.
          </p>
        </div>
        <span className="inline-flex items-center self-start px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
          Demo Mode (Local Requests)
        </span>
      </div>

      {/* Contact Info Notice */}
      <div className="rounded-2xl bg-[#1E293B] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F97316] flex items-center justify-center shrink-0">
            <LifeBuoy className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-extrabold">
              LorrySetu Mediator Support
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Direct phone and email support channels are not configured in this
              environment. Use the request form below to log a support ticket.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <SupportRequestForm
          onSubmitRequest={(req) => setRequests((prev) => [req, ...prev])}
        />
        <SupportFAQ />
      </div>

      {requests.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Info className="w-4 h-4 text-[#F97316]" />
            <span>Submitted Requests (Session)</span>
          </div>
          <div className="divide-y divide-slate-100">
            {requests.map((r) => (
              <div
                key={r.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-bold text-[#1E293B]">
                    {r.id} — {r.subject}
                  </p>
                  {r.reference && (
                    <p className="text-xs text-slate-500">Ref: {r.reference}</p>
                  )}
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 self-start sm:self-auto">
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
