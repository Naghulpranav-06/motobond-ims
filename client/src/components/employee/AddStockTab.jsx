import { CheckCircle2, PlusCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COMPANY_NAME } from '../../constants/catalog.js';
import { buildUniqueRollIds } from '../../utils/rollIds.js';
import { useToast } from '../ToastProvider.jsx';

export default function AddStockTab({ products, vendors, onCreateRollsBatch }) {
  const { showToast } = useToast();
  const [productId, setProductId] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [rollCount, setRollCount] = useState('1');
  const [lengthPerRoll, setLengthPerRoll] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [invoiceOrPoNumber, setInvoiceOrPoNumber] = useState('');
  const [purchaseNotes, setPurchaseNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdRolls, setCreatedRolls] = useState([]);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === productId) || null,
    [products, productId]
  );

  const previewRollIds = useMemo(
    () => buildUniqueRollIds(selectedProduct?.sku, rollCount),
    [selectedProduct?.sku, rollCount]
  );

  const handleProductChange = (nextProductId) => {
    setProductId(nextProductId);
    const found = products.find((p) => p._id === nextProductId);
    if (found) {
      setLengthPerRoll(String(found.standardRollLengthM));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreatedRolls([]);

    const count = Number(rollCount);
    const lengthM = Number(lengthPerRoll);

    if (!selectedProduct) {
      setError('Select a tape product.');
      return;
    }
    if (!vendorId) {
      setError('Select a vendor.');
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 50) {
      setError('Number of rolls must be an integer between 1 and 50.');
      return;
    }
    if (!Number.isFinite(lengthM) || lengthM <= 0) {
      setError('Length per roll must be greater than 0.');
      return;
    }
    if (!batchNumber.trim()) {
      setError('Batch number is required.');
      return;
    }

    const poRef = invoiceOrPoNumber.trim().toUpperCase();
    const notesText = purchaseNotes.trim();
    const receiptParts = [];
    if (poRef) receiptParts.push(`PO/Inv: ${poRef}`);
    if (notesText) receiptParts.push(notesText);
    const receiptNote =
      receiptParts.length > 0
        ? receiptParts.join(' | ')
        : `Goods receipt (${count} rolls) for ${selectedProduct.sku}`;

    const rollIds = buildUniqueRollIds(selectedProduct.sku, count);
    const payloads = rollIds.map((rollId) => ({
      rollId,
      productId: selectedProduct._id,
      vendorId,
      originalLengthM: lengthM,
      batchNumber: batchNumber.trim().toUpperCase(),
      operatorNote: receiptNote,
    }));

    setSubmitting(true);
    try {
      const created = await onCreateRollsBatch(payloads);
      setCreatedRolls(created);
      showToast({
        variant: 'success',
        title: `Stock Added (${created.length} roll${created.length > 1 ? 's' : ''})`,
        description: `${selectedProduct.sku} • Batch ${batchNumber.trim().toUpperCase()}${poRef ? ` • ${poRef}` : ''}`,
      });
      setBatchNumber('');
      setInvoiceOrPoNumber('');
      setPurchaseNotes('');
      setRollCount('1');
    } catch (err) {
      setError(err.message || 'Failed to add stock rolls.');
      showToast({
        variant: 'error',
        title: 'Stock Receipt Failed',
        description: err.message || 'Could not register rolls.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-8"
      >
        <div className="mb-5 flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-[#FF4D1C]" />
          <h3 className="text-base font-bold text-[#0B0F17]">
            Receive New Tape Rolls ({COMPANY_NAME})
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tape Product *
            </label>
            <select
              required
              value={productId}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none"
            >
              <option value="">Select a product SKU...</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.sku} — {product.name} ({product.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Vendor *
            </label>
            <select
              required
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none"
            >
              <option value="">Select a supplier...</option>
              {vendors.map((vendor) => (
                <option key={vendor._id} value={vendor._id}>
                  {vendor.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Batch Number *
            </label>
            <input
              type="text"
              required
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              placeholder="BATCH-2026-A1"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm uppercase focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Number of Rolls Received *
            </label>
            <input
              type="number"
              required
              min="1"
              max="50"
              value={rollCount}
              onChange={(e) => setRollCount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Length Per Roll (m) *
            </label>
            <input
              type="number"
              required
              step="0.01"
              min="0.01"
              value={lengthPerRoll}
              onChange={(e) => setLengthPerRoll(e.target.value)}
              placeholder="50"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Vendor Invoice / PO Number
            </label>
            <input
              type="text"
              value={invoiceOrPoNumber}
              onChange={(e) => setInvoiceOrPoNumber(e.target.value)}
              placeholder="PO-2026-4412 / INV-889"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Purchase Notes (Optional)
            </label>
            <input
              type="text"
              value={purchaseNotes}
              onChange={(e) => setPurchaseNotes(e.target.value)}
              placeholder="GRN dock, COA verified, or shelf-life notes"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {createdRolls.length > 0 && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Added {createdRolls.length} roll(s) and refreshed inventory totals.
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {createdRolls.map((r) => (
                <span
                  key={r.rollId}
                  className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"
                >
                  {r.rollId}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="btn-signal rounded-lg px-5 py-2.5 text-sm disabled:opacity-50"
          >
            <PlusCircle className="btn-icon h-4 w-4" />
            {submitting
              ? 'Generating Rolls...'
              : `Receive ${Number(rollCount) || 0} Roll(s)`}
          </button>
        </div>
      </form>

      <aside className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-4">
        <h4 className="text-sm font-bold text-[#0B0F17]">
          Generated Roll ID Preview
        </h4>
        <p className="mt-1 text-xs text-slate-500">
          Each received roll receives a unique immutable{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5">rollId</code>{' '}
          logged as a RECEIPT transaction.
        </p>

        <div className="mt-4 space-y-2">
          {previewRollIds.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
              Select a product and quantity to preview generated roll IDs.
            </p>
          ) : (
            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {previewRollIds.slice(0, 12).map((id) => (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-mono font-semibold text-[#0B0F17]">
                    {id}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {lengthPerRoll || 0} m
                  </span>
                </div>
              ))}
              {previewRollIds.length > 12 && (
                <p className="pt-1 text-center text-xs text-slate-500">
                  + {previewRollIds.length - 12} more roll IDs
                </p>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
