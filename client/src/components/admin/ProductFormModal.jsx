import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TAPE_CATEGORIES } from '../../constants/catalog.js';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: TAPE_CATEGORIES[0],
  widthMm: '',
  thicknessMm: '',
  brand: '',
  standardRollLengthM: '',
  purchasePrice: '',
  sellingPrice: '',
  minStockMetres: '',
  isActive: true,
};

export default function ProductFormModal({ product, onClose, onSave }) {
  const isEditing = Boolean(product?._id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        sku: product.sku || '',
        category: product.category || TAPE_CATEGORIES[0],
        widthMm: String(product.widthMm ?? ''),
        thicknessMm: String(product.thicknessMm ?? ''),
        brand: product.brand || '',
        standardRollLengthM: String(product.standardRollLengthM ?? ''),
        purchasePrice: String(product.purchasePrice ?? ''),
        sellingPrice: String(product.sellingPrice ?? ''),
        minStockMetres: String(product.minStockMetres ?? ''),
        isActive: product.isActive !== false,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [product]);

  const handleChange = (field) => (event) => {
    const value =
      field === 'isActive' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      widthMm: Number(form.widthMm),
      thicknessMm: Number(form.thicknessMm),
      brand: form.brand.trim(),
      standardRollLengthM: Number(form.standardRollLengthM),
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      minStockMetres: Number(form.minStockMetres),
      isActive: form.isActive,
    };

    try {
      await onSave(payload, product?._id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Product' : 'Add New Product'}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <h3 className="text-lg font-bold text-[#0B0F17]">
            {isEditing ? `Edit Product — ${product.sku}` : 'Add New Tape Product'}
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
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={handleChange('name')}
                placeholder="3M VHB EV Battery Lid 25mm x 1.0mm"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                SKU (Unique) *
              </label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={handleChange('sku')}
                placeholder="MB-VHB-206"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Category *
              </label>
              <select
                value={form.category}
                onChange={handleChange('category')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              >
                {TAPE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Brand / Manufacturer *
              </label>
              <input
                type="text"
                required
                value={form.brand}
                onChange={handleChange('brand')}
                placeholder="3M / Tesa / Nitto"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Standard Roll Length (m) *
              </label>
              <input
                type="number"
                required
                step="0.1"
                min="0.1"
                value={form.standardRollLengthM}
                onChange={handleChange('standardRollLengthM')}
                placeholder="33"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Width (mm) *
              </label>
              <input
                type="number"
                required
                step="0.5"
                min="1"
                value={form.widthMm}
                onChange={handleChange('widthMm')}
                placeholder="25"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thickness (mm) *
              </label>
              <input
                type="number"
                required
                step="0.01"
                min="0.01"
                value={form.thicknessMm}
                onChange={handleChange('thicknessMm')}
                placeholder="1.0"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Purchase Price ($) *
              </label>
              <input
                type="number"
                required
                step="0.01"
                min="0"
                value={form.purchasePrice}
                onChange={handleChange('purchasePrice')}
                placeholder="32.00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Selling Price ($) *
              </label>
              <input
                type="number"
                required
                step="0.01"
                min="0"
                value={form.sellingPrice}
                onChange={handleChange('sellingPrice')}
                placeholder="42.50"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Minimum Stock Level (m) *
              </label>
              <input
                type="number"
                required
                step="1"
                min="0"
                value={form.minStockMetres}
                onChange={handleChange('minStockMetres')}
                placeholder="66"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={handleChange('isActive')}
                  className="h-4 w-4 rounded border-slate-300 text-[#FF4D1C]"
                />
                Product is Active in Catalog
              </label>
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
                  ? 'Save Changes'
                  : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
