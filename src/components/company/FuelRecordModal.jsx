import React, { useEffect, useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { formatINR } from '../../utils/finance';

const FUEL_TYPES = ['Diesel', 'Petrol', 'CNG', 'Electric', 'Other'];
const PAYMENT_METHODS = ['Cash', 'UPI', 'Company Card', 'Credit Account'];

function initialForm(record, trucks) {
  return {
    vehicleReg: record?.vehicleReg || trucks[0]?.regNumber || '',
    driverName: record?.driverName || '',
    date: record?.date || new Date().toISOString().slice(0, 16),
    fuelType: record?.fuelType || 'Diesel',
    quantity: record?.quantity || '',
    pricePerUnit: record?.pricePerUnit || '',
    odometerKm: record?.odometerKm || '',
    stationName: record?.stationName || '',
    paymentMethod: record?.paymentMethod || 'Company Card',
    notes: record?.notes || '',
  };
}

export default function FuelRecordModal({
  isOpen,
  editingRecord,
  trucks = [],
  lastOdometerByVehicle = {},
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => initialForm(editingRecord, trucks));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(initialForm(editingRecord, trucks));
      setError('');
    }
  }, [isOpen, editingRecord, trucks]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const qty = Number(form.quantity) || 0;
  const price = Number(form.pricePerUnit) || 0;
  const totalAmount = Math.round(qty * price * 100) / 100;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.vehicleReg.trim()) {
      setError('Vehicle selection is required.');
      return;
    }
    if (!form.quantity || qty <= 0) {
      setError('Enter a valid positive fuel quantity.');
      return;
    }
    if (!form.pricePerUnit || price <= 0) {
      setError('Enter a valid positive price per unit.');
      return;
    }
    const odo = Number(form.odometerKm);
    if (form.odometerKm !== '' && (Number.isNaN(odo) || odo < 0)) {
      setError('Odometer reading must be a non-negative number.');
      return;
    }
    const prevOdo = lastOdometerByVehicle[form.vehicleReg];
    if (
      !editingRecord &&
      prevOdo !== undefined &&
      form.odometerKm !== '' &&
      odo < prevOdo
    ) {
      setError(
        `Odometer (${odo} km) cannot be lower than previous reading (${prevOdo} km) for ${form.vehicleReg}.`
      );
      return;
    }

    onSave({
      ...editingRecord,
      ...form,
      quantity: qty,
      pricePerUnit: price,
      totalAmount,
      odometerKm: form.odometerKm !== '' ? odo : null,
      source: 'Manual Entry',
    });
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:border-[#F97316]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fuel-form-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#1E293B] text-white flex items-center justify-between">
          <h3 id="fuel-form-title" className="text-lg font-extrabold">
            {editingRecord ? `Edit Fuel Record ${editingRecord.id}` : 'Add Fuel Record'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close fuel form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Vehicle <span className="text-rose-500">*</span>
              </label>
              {trucks.length > 0 ? (
                <select
                  value={form.vehicleReg}
                  onChange={handleChange('vehicleReg')}
                  className={inputCls}
                >
                  {trucks.map((t) => (
                    <option key={t.id} value={t.regNumber}>
                      {t.regNumber} ({t.brand} {t.model})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.vehicleReg}
                  onChange={handleChange('vehicleReg')}
                  placeholder="e.g., AP 16 TZ 4491"
                  className={inputCls}
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Driver (Optional)
              </label>
              <input
                type="text"
                value={form.driverName}
                onChange={handleChange('driverName')}
                placeholder="Driver name"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Fuel Date & Time
              </label>
              <input
                type="datetime-local"
                value={form.date}
                onChange={handleChange('date')}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Fuel Type
              </label>
              <select
                value={form.fuelType}
                onChange={handleChange('fuelType')}
                className={inputCls}
              >
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Quantity (Litres / Units) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={form.quantity}
                onChange={handleChange('quantity')}
                placeholder="e.g., 120"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Price per Unit (INR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.pricePerUnit}
                onChange={handleChange('pricePerUnit')}
                placeholder="e.g., 96.5"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Odometer Reading (km)
              </label>
              <input
                type="number"
                min="0"
                value={form.odometerKm}
                onChange={handleChange('odometerKm')}
                placeholder="e.g., 45200"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Payment Method
              </label>
              <select
                value={form.paymentMethod}
                onChange={handleChange('paymentMethod')}
                className={inputCls}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 flex items-center justify-between text-sm">
            <span className="font-bold text-slate-500">Calculated Total:</span>
            <span className="text-lg font-extrabold text-[#1E293B]">
              {formatINR(totalAmount)}
            </span>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#1E293B] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{editingRecord ? 'Save Changes' : 'Save Fuel Record'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
