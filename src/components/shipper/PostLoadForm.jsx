import React, { useState } from 'react';
import {
  MapPin,
  Package,
  Calendar,
  User,
  Send,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import LoadFormSection from './LoadFormSection';
import LoadSubmissionSummary from './LoadSubmissionSummary';
import LoadConfirmationModal from './LoadConfirmationModal';

const TRUCK_TYPES = [
  'Open Body',
  'Container (Closed)',
  'Trailer / Flatbed',
  'Tipper / Dumper',
  'Refrigerated',
];

const CAPACITY_OPTIONS = [
  '9 Tons (6-Wheeler)',
  '16 Tons (10-Wheeler)',
  '21 Tons (12-Wheeler)',
  '25 Tons (14-Wheeler)',
  '30+ Tons (Trailer)',
];

function createInitialState(currentUser) {
  return {
    pickupLocation: '',
    deliveryLocation: '',
    material: '',
    truckType: 'Open Body',
    weightTons: '',
    requiredCapacity: '16 Tons (10-Wheeler)',
    pickupDate: '',
    deliveryDate: '',
    budgetAmount: '',
    instructions: '',
    contactName: currentUser?.fullName || '',
    contactPhone: currentUser?.phone || '',
  };
}

export default function PostLoadForm({
  currentUser,
  onSubmitLoad,
  onNavigateDashboard,
}) {
  const [formData, setFormData] = useState(() => createInitialState(currentUser));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLoad, setSubmittedLoad] = useState(null);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.pickupLocation.trim()) {
      nextErrors.pickupLocation = 'Pickup location is required.';
    }
    if (!formData.deliveryLocation.trim()) {
      nextErrors.deliveryLocation = 'Delivery location is required.';
    }
    if (!formData.material.trim()) {
      nextErrors.material = 'Material / goods description is required.';
    }
    const weight = Number(formData.weightTons);
    if (!formData.weightTons || Number.isNaN(weight) || weight <= 0) {
      nextErrors.weightTons = 'Enter a valid positive weight in tons.';
    }
    if (!formData.pickupDate) {
      nextErrors.pickupDate = 'Pickup date is required.';
    }
    if (!formData.deliveryDate) {
      nextErrors.deliveryDate = 'Expected delivery date is required.';
    } else if (
      formData.pickupDate &&
      formData.deliveryDate < formData.pickupDate
    ) {
      nextErrors.deliveryDate =
        'Delivery date cannot be earlier than pickup date.';
    }
    const budget = Number(formData.budgetAmount);
    if (!formData.budgetAmount || Number.isNaN(budget) || budget <= 0) {
      nextErrors.budgetAmount = 'Enter a valid positive expected budget.';
    }
    if (!formData.contactName.trim()) {
      nextErrors.contactName = 'Contact name is required.';
    }
    if (!formData.contactPhone.trim()) {
      nextErrors.contactPhone = 'Contact phone is required.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      // Isolated mock-data adapter (no backend API endpoint exists yet)
      await new Promise((resolve) => setTimeout(resolve, 400));

      const newLoad = {
        id: `LD-${Date.now().toString().slice(-4)}`,
        pickupLocation: formData.pickupLocation.trim(),
        deliveryLocation: formData.deliveryLocation.trim(),
        material: formData.material.trim(),
        truckType: formData.truckType,
        weight: `${Number(formData.weightTons)} Tons`,
        weightTons: Number(formData.weightTons),
        requiredCapacity: formData.requiredCapacity,
        pickupDate: formData.pickupDate,
        deliveryDate: formData.deliveryDate,
        budgetAmount: Number(formData.budgetAmount),
        instructions: formData.instructions.trim(),
        contactName: formData.contactName.trim(),
        contactPhone: formData.contactPhone.trim(),
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };

      if (onSubmitLoad) {
        onSubmitLoad(newLoad);
      }
      setSubmittedLoad(newLoad);
    } catch {
      setSubmitError('Unable to submit load right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedLoad(null);
    setFormData(createInitialState(currentUser));
    setErrors({});
  };

  const inputCls = (hasError) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium text-[#1E293B] bg-white focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? 'border-rose-400 focus:ring-rose-200'
        : 'border-slate-300 focus:border-[#F97316] focus:ring-[#F97316]/20'
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
            Post a New Load
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Provide route, cargo, and schedule details to receive verified lorry quotes.
          </p>
        </div>
        <span className="inline-flex items-center self-start px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
          Mock Adapter Mode (Local State)
        </span>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
      >
        <div className="lg:col-span-2 space-y-6">
          {/* Route Details */}
          <LoadFormSection
            title="Route Details"
            description="Specify origin and destination cities or hubs."
            icon={MapPin}
          >
            <div>
              <label
                htmlFor="pickupLocation"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Pickup Location <span className="text-rose-500">*</span>
              </label>
              <input
                id="pickupLocation"
                type="text"
                value={formData.pickupLocation}
                onChange={handleChange('pickupLocation')}
                placeholder="e.g., Vijayawada, AP"
                className={inputCls(errors.pickupLocation)}
                aria-invalid={Boolean(errors.pickupLocation)}
              />
              {errors.pickupLocation && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.pickupLocation}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="deliveryLocation"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Delivery Location <span className="text-rose-500">*</span>
              </label>
              <input
                id="deliveryLocation"
                type="text"
                value={formData.deliveryLocation}
                onChange={handleChange('deliveryLocation')}
                placeholder="e.g., Hyderabad, TS"
                className={inputCls(errors.deliveryLocation)}
                aria-invalid={Boolean(errors.deliveryLocation)}
              />
              {errors.deliveryLocation && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.deliveryLocation}
                </p>
              )}
            </div>
          </LoadFormSection>

          {/* Cargo & Truck Requirements */}
          <LoadFormSection
            title="Cargo & Truck Requirements"
            description="Describe the goods, weight, and required vehicle."
            icon={Package}
          >
            <div className="sm:col-span-2">
              <label
                htmlFor="material"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Material / Goods Description <span className="text-rose-500">*</span>
              </label>
              <input
                id="material"
                type="text"
                value={formData.material}
                onChange={handleChange('material')}
                placeholder="e.g., Agricultural Rice Bags, Steel Coils, FMCG Cartons"
                className={inputCls(errors.material)}
                aria-invalid={Boolean(errors.material)}
              />
              {errors.material && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.material}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="weightTons"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Load Weight (Tons) <span className="text-rose-500">*</span>
              </label>
              <input
                id="weightTons"
                type="number"
                min="0.5"
                step="0.5"
                value={formData.weightTons}
                onChange={handleChange('weightTons')}
                placeholder="e.g., 16"
                className={inputCls(errors.weightTons)}
                aria-invalid={Boolean(errors.weightTons)}
              />
              {errors.weightTons && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.weightTons}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="truckType"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Truck Type Required
              </label>
              <select
                id="truckType"
                value={formData.truckType}
                onChange={handleChange('truckType')}
                className={inputCls(false)}
              >
                {TRUCK_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="requiredCapacity"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Required Truck Capacity
              </label>
              <select
                id="requiredCapacity"
                value={formData.requiredCapacity}
                onChange={handleChange('requiredCapacity')}
                className={inputCls(false)}
              >
                {CAPACITY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </LoadFormSection>

          {/* Schedule & Budget */}
          <LoadFormSection
            title="Schedule & Freight Budget"
            description="Set pickup/delivery dates and expected freight amount."
            icon={Calendar}
          >
            <div>
              <label
                htmlFor="pickupDate"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Pickup Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="pickupDate"
                type="date"
                value={formData.pickupDate}
                onChange={handleChange('pickupDate')}
                className={inputCls(errors.pickupDate)}
                aria-invalid={Boolean(errors.pickupDate)}
              />
              {errors.pickupDate && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.pickupDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="deliveryDate"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Expected Delivery Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="deliveryDate"
                type="date"
                value={formData.deliveryDate}
                onChange={handleChange('deliveryDate')}
                className={inputCls(errors.deliveryDate)}
                aria-invalid={Boolean(errors.deliveryDate)}
              />
              {errors.deliveryDate && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.deliveryDate}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="budgetAmount"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Budget / Expected Freight Amount (INR){' '}
                <span className="text-rose-500">*</span>
              </label>
              <input
                id="budgetAmount"
                type="number"
                min="500"
                step="100"
                value={formData.budgetAmount}
                onChange={handleChange('budgetAmount')}
                placeholder="e.g., 28000"
                className={inputCls(errors.budgetAmount)}
                aria-invalid={Boolean(errors.budgetAmount)}
              />
              {errors.budgetAmount && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.budgetAmount}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="instructions"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Additional Instructions (Optional)
              </label>
              <textarea
                id="instructions"
                rows={3}
                value={formData.instructions}
                onChange={handleChange('instructions')}
                placeholder="e.g., Tarpaulin cover required, loading dock hours 8 AM - 6 PM"
                className={inputCls(false)}
              />
            </div>
          </LoadFormSection>

          {/* Contact Details */}
          <LoadFormSection
            title="Contact Details"
            description="Pre-filled from your authenticated Shipper profile."
            icon={User}
          >
            <div>
              <label
                htmlFor="contactName"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Contact Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="contactName"
                type="text"
                value={formData.contactName}
                onChange={handleChange('contactName')}
                className={inputCls(errors.contactName)}
                aria-invalid={Boolean(errors.contactName)}
              />
              {errors.contactName && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.contactName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contactPhone"
                className="block text-xs font-bold text-[#1E293B] mb-1.5"
              >
                Contact Phone <span className="text-rose-500">*</span>
              </label>
              <input
                id="contactPhone"
                type="tel"
                value={formData.contactPhone}
                onChange={handleChange('contactPhone')}
                className={inputCls(errors.contactPhone)}
                aria-invalid={Boolean(errors.contactPhone)}
              />
              {errors.contactPhone && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {errors.contactPhone}
                </p>
              )}
            </div>
          </LoadFormSection>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onNavigateDashboard}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-[#1E293B] text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Posting Load...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Load</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Summary Sidebar */}
        <div className="lg:col-span-1">
          <LoadSubmissionSummary formData={formData} />
        </div>
      </form>

      <LoadConfirmationModal
        isOpen={Boolean(submittedLoad)}
        submittedLoad={submittedLoad}
        onClose={handleReset}
        onViewLoads={() => {
          handleReset();
          if (onNavigateDashboard) onNavigateDashboard();
        }}
      />
    </div>
  );
}
