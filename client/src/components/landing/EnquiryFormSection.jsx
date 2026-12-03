import {
  Award,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { COMPANY_NAME, TAPE_CATEGORIES } from '../../constants/catalog.js';
import { submitEnquiry } from '../../services/enquiriesApi.js';
import { useToast } from '../ToastProvider.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s()-]{7,20}$/;

function validateField(field, value) {
  const trimmed = String(value ?? '').trim();
  switch (field) {
    case 'name':
      return trimmed ? '' : 'Full name is required.';
    case 'company':
      return trimmed ? '' : 'Company / plant name is required.';
    case 'email':
      if (!trimmed) return 'Work email is required.';
      return EMAIL_RE.test(trimmed) ? '' : 'Enter a valid email address.';
    case 'phone': {
      if (!trimmed) return 'Phone number is required.';
      const digitCount = trimmed.replace(/\D/g, '').length;
      return PHONE_RE.test(trimmed) && digitCount >= 7
        ? ''
        : 'Enter a valid phone number (at least 7 digits).';
    }
    case 'applicationCategory':
      return trimmed ? '' : 'Select an application category.';
    case 'message':
      return trimmed.length >= 8
        ? ''
        : 'Please provide at least 8 characters describing your requirements.';
    default:
      return '';
  }
}

export default function EnquiryFormSection({ prefill, onEnquirySubmitted }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    applicationCategory: TAPE_CATEGORIES[0],
    message: '',
  });
  const [attachedItems, setAttachedItems] = useState([]);
  const [isBasketSubmission, setIsBasketSubmission] = useState(false);

  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    if (!prefill) return;
    setSubmittedRecord(null);
    const nextItems = Array.isArray(prefill.items)
      ? prefill.items
      : prefill.sku
        ? [
            {
              productId: prefill.productId,
              sku: prefill.sku,
              name: prefill.name,
              category: prefill.category,
            },
          ]
        : [];

    setAttachedItems(nextItems);
    setIsBasketSubmission(Boolean(prefill.fromBasket));

    const starterMessage =
      nextItems.length > 1
        ? `Requesting consolidated quote, datasheets, and MOQ for ${nextItems.length} SKUs: ${nextItems.map((i) => i.sku).join(', ')}.`
        : prefill.sku
          ? `Requesting technical datasheet, MOQ, and pricing for ${prefill.sku} (${prefill.name}).`
          : '';

    setForm((prev) => ({
      ...prev,
      applicationCategory:
        prefill.category ||
        nextItems[0]?.category ||
        prev.applicationCategory,
      message: starterMessage || prev.message,
    }));

    if (starterMessage) {
      setFieldErrors((prev) => ({ ...prev, message: '' }));
    }
  }, [prefill]);

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    if (touched[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validateField(field, nextValue),
      }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors((prev) => ({
      ...prev,
      [field]: validateField(field, form[field]),
    }));
  };

  const handleRemoveAttachedItem = (sku) => {
    setAttachedItems((prev) => prev.filter((item) => item.sku !== sku));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const allFields = [
      'name',
      'company',
      'email',
      'phone',
      'applicationCategory',
      'message',
    ];
    const nextTouched = {};
    const nextErrors = {};
    for (const f of allFields) {
      nextTouched[f] = true;
      const err = validateField(f, form[f]);
      if (err) nextErrors[f] = err;
    }

    setTouched(nextTouched);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        ...(attachedItems.length > 0
          ? {
              items: attachedItems.map((item) => ({
                ...(item.productId ? { productId: item.productId } : {}),
                sku: item.sku,
                name: item.name,
                category: item.category,
              })),
            }
          : {}),
      };
      const created = await submitEnquiry(payload);
      setSubmittedRecord(created);
      showToast({
        variant: 'success',
        title: `Enquiry Received by ${COMPANY_NAME}`,
        description: `Reference ID: ${created._id || 'Logged'}`,
      });
      if (onEnquirySubmitted) {
        onEnquirySubmitted({ clearBasket: isBasketSubmission });
      }
      setForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        applicationCategory: TAPE_CATEGORIES[0],
        message: '',
      });
      setAttachedItems([]);
      setIsBasketSubmission(false);
      setTouched({});
      setFieldErrors({});
    } catch (err) {
      setSubmitError(
        err.message || `Could not submit enquiry to ${COMPANY_NAME} API.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${
      touched[field] && fieldErrors[field]
        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-600'
        : 'border-slate-300 bg-white focus:border-[#FF4D1C]'
    }`;

  return (
    <section
      id="enquiry"
      className="bg-millimeter-grid border-t border-[#E2E8F0] py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <span className="text-xs font-bold tracking-widest text-[#FF4D1C] uppercase">
            Technical Sales &amp; Sampling
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B0F17]">
            Engage {COMPANY_NAME} Application Engineers
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Request sample rolls, custom slit widths, PPAP documentation, or
            volume contract pricing for your Tier 1 or Tier 2 production line.
          </p>

          <div className="mt-8 space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-sm shadow-xs">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-bold tracking-wider text-[#FF4D1C] uppercase">
                Corporate Contact Details
              </p>
              <p className="mt-1 text-base font-bold text-[#0B0F17]">
                {COMPANY_NAME} — Precision Conversion Plant
              </p>
            </div>

            <div className="space-y-3.5 text-xs text-slate-600 sm:text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D1C]" />
                <div>
                  <span className="block text-[11px] font-bold text-slate-400 uppercase">
                    Industrial Plant Address
                  </span>
                  <span className="font-medium text-[#0B0F17]">
                    Plot 42, Chakan Industrial Area Phase II, Pune, Maharashtra
                    410501, India
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D1C]" />
                <div>
                  <span className="block text-[11px] font-bold text-slate-400 uppercase">
                    Application Engineering Desk
                  </span>
                  <span className="font-mono font-semibold text-[#0B0F17]">
                    +91-20-6680-4200
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D1C]" />
                <div>
                  <span className="block text-[11px] font-bold text-slate-400 uppercase">
                    OEM Sales &amp; Sampling Email
                  </span>
                  <span className="font-mono font-semibold text-[#0B0F17]">
                    sales@motobondindustries.com
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F4F0] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0B0F17] uppercase">
                <Award className="h-4 w-4 text-emerald-600" />
                ISO &amp; IATF Quality Highlights
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  IATF 16949:2016 Automotive Quality System Aligned
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  ISO 9001:2015 Certified Cleanroom Precision Slitting (&plusmn;0.1
                  mm)
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  PPAP Level 3, COA &amp; Full Roll-Level Batch Traceability
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submittedRecord ? (
            <div
              role="status"
              className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-white px-6 py-12 text-center shadow-xs"
            >
              <svg
                viewBox="0 0 56 56"
                className="h-16 w-16"
                aria-hidden="true"
              >
                <circle
                  cx="28"
                  cy="28"
                  r="25"
                  fill="#ECFDF5"
                  stroke="#10B981"
                  strokeWidth="3"
                  className="animate-checkmark-circle"
                />
                <path
                  d="M17 29l7 7 15-15"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-checkmark-path"
                />
              </svg>

              <h3 className="mt-5 text-2xl font-bold text-[#0B0F17]">
                Technical Enquiry Submitted
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Thank you. {COMPANY_NAME} application engineers have logged your
                request and will respond within one business day.
              </p>

              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F5F4F0] px-4 py-3 text-xs">
                <span className="text-slate-500">Reference ID: </span>
                <span className="font-mono font-bold text-[#0B0F17]">
                  {submittedRecord._id || 'Logged'}
                </span>
                {Array.isArray(submittedRecord.items) &&
                  submittedRecord.items.length > 0 && (
                    <p className="mt-1 font-mono text-[11px] text-emerald-700">
                      Included SKUs:{' '}
                      {submittedRecord.items.map((i) => i.sku).join(', ')}
                    </p>
                  )}
              </div>

              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="btn-obsidian mt-6 rounded-lg px-5 py-2.5 text-xs"
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8"
            >
              {attachedItems.length > 0 && (
                <div className="mb-5 rounded-xl border border-[#E2E8F0] bg-[#F5F4F0] p-3.5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0B0F17]">
                      Included SKUs ({attachedItems.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachedItems([])}
                      className="font-semibold text-slate-500 hover:text-[#0B0F17]"
                    >
                      Clear SKUs
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {attachedItems.map((item) => (
                      <span
                        key={item.sku}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#0B0F17]"
                      >
                        {item.sku}
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachedItem(item.sku)}
                          aria-label={`Remove ${item.sku}`}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange('name')}
                    onBlur={handleBlur('name')}
                    aria-invalid={Boolean(touched.name && fieldErrors.name)}
                    placeholder="Anirudh Sharma"
                    className={inputClass('name')}
                  />
                  {touched.name && fieldErrors.name && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Company / Plant Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.company}
                    onChange={handleChange('company')}
                    onBlur={handleBlur('company')}
                    aria-invalid={Boolean(
                      touched.company && fieldErrors.company
                    )}
                    placeholder="Tier-1 Mobility Systems Ltd."
                    className={inputClass('company')}
                  />
                  {touched.company && fieldErrors.company && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.company}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    onBlur={handleBlur('email')}
                    aria-invalid={Boolean(touched.email && fieldErrors.email)}
                    placeholder="engineering@supplier.com"
                    className={inputClass('email')}
                  />
                  {touched.email && fieldErrors.email && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={handleChange('phone')}
                    onBlur={handleBlur('phone')}
                    aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                    placeholder="+91 98200 12345"
                    className={inputClass('phone')}
                  />
                  {touched.phone && fieldErrors.phone && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Application Category *
                  </label>
                  <select
                    value={form.applicationCategory}
                    onChange={handleChange('applicationCategory')}
                    onBlur={handleBlur('applicationCategory')}
                    className={inputClass('applicationCategory')}
                  >
                    {TAPE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                    <option value="Custom Slitting & Die-Cut">
                      Custom Slitting &amp; Die-Cut
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Technical Requirements / Substrate / Volume *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={handleChange('message')}
                    onBlur={handleBlur('message')}
                    aria-invalid={Boolean(
                      touched.message && fieldErrors.message
                    )}
                    placeholder="Specify substrate materials, operating temperature, required width (mm), and monthly metre volume..."
                    className={inputClass('message')}
                  />
                  {touched.message && fieldErrors.message && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>
              </div>

              {submitError && (
                <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {submitError}
                </div>
              )}

              <div className="mt-6 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-signal rounded-lg px-6 py-3 text-sm disabled:opacity-50"
                >
                  <Send className="btn-icon h-4 w-4" />
                  {submitting
                    ? 'Submitting Enquiry...'
                    : 'Submit Technical Enquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
