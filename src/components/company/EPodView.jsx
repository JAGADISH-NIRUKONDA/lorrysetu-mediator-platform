import React, { useRef, useState } from 'react';
import {
  FileCheck2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  PenTool,
  Trash2,
  Send,
  Printer,
} from 'lucide-react';
import CompanyKpiCard from './CompanyKpiCard';

export default function EPodView({ currentUser, initialPods = [] }) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const [pods, setPods] = useState(() =>
    initialPods.map((p) => ({ ...p, companyId: p.companyId || companyId }))
  );

  const [shipmentId, setShipmentId] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [deliveredQty, setDeliveredQty] = useState('');
  const [condition, setCondition] = useState('Good / Intact');
  const [notes, setNotes] = useState('');
  const [hasSignature, setHasSignature] = useState(false);
  const [error, setError] = useState('');

  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  const startDraw = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    isDrawingRef.current = true;
    setHasSignature(true);
  };

  const draw = (e) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1E293B';
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleSubmitPod = (e) => {
    e.preventDefault();
    if (!shipmentId.trim()) {
      setError('Shipment / Booking ID is required.');
      return;
    }
    if (!receiverName.trim()) {
      setError('Receiver name is required.');
      return;
    }
    if (!hasSignature) {
      setError('Receiver acknowledgement signature is required.');
      return;
    }
    if (
      pods.some(
        (p) => p.shipmentId.toLowerCase() === shipmentId.trim().toLowerCase()
      )
    ) {
      setError(`Proof of delivery already submitted for ${shipmentId.trim()}.`);
      return;
    }

    const signatureDataUrl = canvasRef.current
      ? canvasRef.current.toDataURL('image/png')
      : '';

    setPods((prev) => [
      {
        id: `POD-${Date.now().toString().slice(-4)}`,
        companyId,
        shipmentId: shipmentId.trim().toUpperCase(),
        receiverName: receiverName.trim(),
        deliveredQty: deliveredQty.trim() || 'Full Load',
        condition,
        notes: notes.trim(),
        signatureDataUrl,
        status: 'Proof Submitted',
        submittedAt: new Date().toLocaleString('en-IN'),
      },
      ...prev,
    ]);

    setShipmentId('');
    setReceiverName('');
    setDeliveredQty('');
    setNotes('');
    clearSignature();
    setError('');
  };

  const handleStatusChange = (id, status) => {
    setPods((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Digital Proof of Delivery (e-POD)
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
              SMS OTP Provider Unavailable
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Capture receiver acknowledgement signatures, delivery condition, and verify proof submissions.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CompanyKpiCard
          title="Total e-PODs"
          value={pods.length}
          icon={FileCheck2}
        />
        <CompanyKpiCard
          title="Verified"
          value={pods.filter((p) => p.status === 'Verified').length}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <CompanyKpiCard
          title="Pending Review"
          value={pods.filter((p) => p.status === 'Proof Submitted').length}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-700"
        />
        <CompanyKpiCard
          title="Rejected"
          value={pods.filter((p) => p.status === 'Rejected').length}
          icon={AlertTriangle}
          accentClass="bg-rose-50 text-rose-600"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Submit e-POD Form */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Submit Delivery Proof
          </h3>

          {error && (
            <p role="alert" className="text-xs font-bold text-rose-600">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmitPod} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Shipment / Booking ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={shipmentId}
                  onChange={(e) => setShipmentId(e.target.value)}
                  placeholder="e.g., SHP-9012"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Receiver Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="e.g., Kiran Kumar"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Delivered Quantity
                </label>
                <input
                  type="text"
                  value={deliveredQty}
                  onChange={(e) => setDeliveredQty(e.target.value)}
                  placeholder="e.g., 21 Tons / 420 Bags"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#1E293B] mb-1">
                  Delivery Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B] bg-white"
                >
                  <option value="Good / Intact">Good / Intact</option>
                  <option value="Minor Packaging Wear">Minor Packaging Wear</option>
                  <option value="Damaged / Short">Damaged / Short</option>
                </select>
              </div>
            </div>

            {/* Receiver Signature Pad */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#1E293B] flex items-center gap-1">
                  <PenTool className="w-3.5 h-3.5 text-[#F97316]" />
                  <span>Receiver Acknowledgement Signature *</span>
                </label>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="inline-flex items-center gap-1 text-rose-600 font-bold cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={460}
                height={120}
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
                className="w-full h-28 rounded-xl border border-slate-300 bg-[#F8FAFC] touch-none cursor-crosshair"
              />
            </div>

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery notes (optional)..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-[#1E293B]"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Submit Proof of Delivery</span>
            </button>
          </form>
        </section>

        {/* Submitted e-PODs */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-extrabold text-[#1E293B]">
            Submitted Proof Records
          </h3>

          {pods.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200">
              No proof of delivery records submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs space-y-3">
              {pods.map((p) => (
                <div key={p.id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#1E293B]">
                      {p.id} • {p.shipmentId}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#1E293B] font-bold">
                      {p.status}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    Receiver: <strong>{p.receiverName}</strong> • {p.condition}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {p.status === 'Proof Submitted' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(p.id, 'Verified')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Verify</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(p.id, 'Rejected')}
                          className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 font-bold cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {p.status === 'Verified' && (
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 text-[#1E293B] font-bold cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#F97316]" />
                        <span>Print Verified Receipt</span>
                      </button>
                    )}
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
