import { PackagePlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildUniqueRollIds } from '../../utils/rollIds.js';
import { useToast } from '../ToastProvider.jsx';

export default function RestockModal({
  product,
  vendors,
  onClose,
  onCreateRollsBatch,
}) {
  const { showToast } = useToast();
  const [vendorId, setVendorId] = useState('');
  const [rollCount, setRollCount] = useState('3');
  const [lengthPerRoll, setLengthPerRoll] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [operatorNote, setOperatorNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setLengthPerRoll(String(product.standardRollLengthM || 33));
      const matchedVendor = vendors.find((v) =>
        (v.suppliedCategories || []).includes(product.category)
      );
      setVendorId(matchedVendor?._id || vendors[0]?._id || '');
      setBatchNumber('');
      setOperatorNote(`Restock receipt for ${product.sku}`);
    }
  }, [product, vendors]);

  if (!product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const count = Number(rollCount);
    const lengthM = Number(lengthPerRoll);

    if (!vendorId || !batchNumber.trim()) {
      setError('Vendor and Batch Number are required.');
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 50) {
      setError('Roll count must be between 1 and 50.');
      return;
    }
    if (!Number.isFinite(lengthM) || lengthM <= 0) {
      setError('Length per roll must be greater than 0.');
      return;
    }

    const rollIds = buildUniqueRollIds(product.sku, count);
    const payloads = rollIds.map((rollId) => ({
      rollId,
      productId: product._id,
      vendorId,
      originalLengthM: lengthM,
      batchNumber: batchNumber.trim().toUpperCase(),
      operatorNote: operatorNote.trim() || `Restock receipt for ${product.sku}`,
    }));

    setSubmitting(true);
    try {
      await onCreateRollsBatch(payloads);
      showToast({
        variant: 'success',
        title: `Restocked ${product.sku}`,
        description: `Added ${count} roll(s) of ${lengthM} m each (Batch ${batchNumber.trim().toUpperCase()}).`,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to restock rolls.');
      showToast({
        variant: 'error',
        title: 'Restock Failed',
        description: err.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Restock ${product.sku}`}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <PackagePlus className="h-5 w-5 text-[#FF4D1C]" />
              <h3 className="text-lg font-bold text-[#0B0F17]">
                Restock {product.sku}
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {product.name} &bull; Current undamaged:{' '}
              <strong>{Number(product.availableLengthM || 0).toFixed(1)} m</strong>{' '}
              (Min: {product.minStockMetres} m)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] p-1.5 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Vendor *
            </label>
            <select
              required
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
            >
              <option value="">Select vendor...</option>
              {vendors.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Rolls Received *
              </label>
              <input
                type="number"
                required
                min="1"
                max="50"
                value={rollCount}
                onChange={(e) => setRollCount(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Length / Roll (m) *
              </label>
              <input
                type="number"
                required
                step="0.01"
                min="0.01"
                value={lengthPerRoll}
                onChange={(e) => setLengthPerRoll(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Batch Number *
            </label>
            <input
              type="text"
              required
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              placeholder="BATCH-RESTOCK-01"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Operator Note
            </label>
            <input
              type="text"
              value={operatorNote}
              onChange={(e) => setOperatorNote(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
            />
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF4D1C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#E03E10] disabled:opacity-50"
            >
              <PackagePlus className="h-4 w-4" />
              {submitting ? 'Receiving...' : 'Confirm Stock Receipt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
