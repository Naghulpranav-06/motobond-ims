import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TAPE_CATEGORIES } from '../../constants/catalog.js';

const EMPTY_VENDOR = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  gstOrTaxId: '',
  address: '',
  suppliedCategories: [],
};

export default function VendorFormModal({ vendor, onClose, onSave }) {
  const isEditing = Boolean(vendor?._id);
  const [form, setForm] = useState(EMPTY_VENDOR);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (vendor) {
      setForm({
        name: vendor.name || '',
        contactPerson: vendor.contactPerson || '',
        email: vendor.email || '',
        phone: vendor.phone || '',
        gstOrTaxId: vendor.gstOrTaxId || '',
        address: vendor.address || '',
        suppliedCategories: vendor.suppliedCategories || [],
      });
    } else {
      setForm(EMPTY_VENDOR);
    }
  }, [vendor]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const toggleCategory = (category) => {
    setForm((prev) => {
      const exists = prev.suppliedCategories.includes(category);
      return {
        ...prev,
        suppliedCategories: exists
          ? prev.suppliedCategories.filter((c) => c !== category)
          : [...prev.suppliedCategories, category],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSave(
        {
          ...form,
          name: form.name.trim(),
          contactPerson: form.contactPerson.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          gstOrTaxId: form.gstOrTaxId.trim().toUpperCase(),
          address: form.address.trim(),
        },
        vendor?._id
      );
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save vendor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Vendor' : 'Add Vendor'}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <h3 className="text-lg font-bold text-[#0B0F17]">
            {isEditing ? `Edit Vendor — ${vendor.name}` : 'Add Automotive Tape Vendor'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] p-1.5 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Vendor Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Tesa Automotive Tapes Pvt Ltd"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Contact Person *
              </label>
              <input
                type="text"
                required
                value={form.contactPerson}
                onChange={handleChange('contactPerson')}
                placeholder="Ananya Deshmukh"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                GST / Tax ID *
              </label>
              <input
                type="text"
                required
                value={form.gstOrTaxId}
                onChange={handleChange('gstOrTaxId')}
                placeholder="33AAACT4521B1Z2"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={handleChange('email')}
                placeholder="supply@vendor.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone *
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="+91-44-4801-2202"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Address *
              </label>
              <textarea
                required
                rows={2}
                value={form.address}
                onChange={handleChange('address')}
                placeholder="Industrial park address, city, state"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <span className="mb-2 block text-xs font-semibold text-slate-700">
                Supplied Categories
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TAPE_CATEGORIES.map((category) => {
                  const checked = form.suppliedCategories.includes(category);
                  return (
                    <label
                      key={category}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium ${
                        checked
                          ? 'border-[#FF4D1C] bg-blue-50 text-[#FF4D1C]'
                          : 'border-[#E2E8F0] text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(category)}
                        className="h-3.5 w-3.5 rounded border-slate-300"
                      />
                      {category}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#FF4D1C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#E03E10] disabled:opacity-50"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Vendor'
                  : 'Create Vendor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
