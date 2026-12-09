import React, { useState } from 'react';
import { Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SupportRequestForm({ onSubmitRequest }) {
  const [subject, setSubject] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const next = {};
    const cleanSub = subject.trim();
    const cleanDesc = description.trim();
    if (!cleanSub) {
      next.subject = 'Subject is required.';
    } else if (cleanSub.length < 5 || cleanSub.length > 120) {
      next.subject = 'Subject must be between 5 and 120 characters.';
    }
    if (!cleanDesc) {
      next.description = 'Description is required.';
    } else if (cleanDesc.length < 15 || cleanDesc.length > 1000) {
      next.description = 'Description must be between 15 and 1000 characters.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const newReq = {
        id: `SUP-${Date.now().toString().slice(-4)}`,
        subject: subject.trim(),
        reference: reference.trim() || undefined,
        description: description.trim(),
        status: 'Submitted (Local Demo)',
        createdAt: new Date().toLocaleString(),
      };
      if (onSubmitRequest) onSubmitRequest(newReq);
      setSubject('');
      setReference('');
      setDescription('');
      setErrors({});
      setSubmitSuccess(true);
    } catch {
      setSubmitError('Unable to submit support request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
      <div>
        <h3 className="text-base font-extrabold text-[#1E293B]">
          Submit a Support Request
        </h3>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Describe your issue and our mediator team will review it.
        </p>
      </div>

      {submitSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Support request recorded locally (Demo Mode).</span>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="support-subject"
            className="block text-xs font-bold text-[#1E293B] mb-1.5"
          >
            Subject <span className="text-rose-500">*</span>
          </label>
          <input
            id="support-subject"
            type="text"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              if (errors.subject) setErrors((p) => ({ ...p, subject: '' }));
            }}
            placeholder="e.g., Delay in vehicle assignment for LD-4821"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
            aria-invalid={Boolean(errors.subject)}
          />
          {errors.subject && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {errors.subject}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="support-ref"
            className="block text-xs font-bold text-[#1E293B] mb-1.5"
          >
            Related Booking / Load Reference (Optional)
          </label>
          <input
            id="support-ref"
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g., LD-4821 or BK-3011"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
          />
        </div>

        <div>
          <label
            htmlFor="support-desc"
            className="block text-xs font-bold text-[#1E293B] mb-1.5"
          >
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="support-desc"
            rows={4}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description)
                setErrors((p) => ({ ...p, description: '' }));
            }}
            placeholder="Provide details so we can assist you faster..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-[#1E293B] focus:outline-none focus:border-[#F97316]"
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {errors.description}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Submit Request</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
