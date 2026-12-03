import {
  CheckCircle2,
  Loader2,
  PackagePlus,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createRoll } from '../../services/rollsApi.js';
import { buildUniqueRollIds } from '../../utils/rollIds.js';
import { useToast } from '../ToastProvider.jsx';

export default function BulkRestockModal({
  products = [],
  vendors = [],
  operatorName = 'Plant Admin',
  onClose,
  onCompleted,
}) {
  const { showToast } = useToast();
  const [vendorId, setVendorId] = useState('');
  const [batchPrefix, setBatchPrefix] = useState('');
  const [rows, setRows] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!products || products.length === 0) return;
    setVendorId(vendors[0]?._id || '');
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    setBatchPrefix(`BULK-${stamp}`);
    setRows(
      products.map((p) => {
        const available = Number(p.availableLengthM || 0);
        const shortfall = Math.max(0, Number(p.minStockMetres || 0) - available);
        const stdLen = Math.max(1, Number(p.standardRollLengthM || 33));
        const suggestedRolls = Math.max(1, Math.ceil(shortfall / stdLen));
        return {
          productId: p._id,
          sku: p.sku,
          name: p.name,
          shortfall,
          rollsCount: String(suggestedRolls),
          lengthPerRoll: String(stdLen),
          status: 'idle', // 'idle' | 'submitting' | 'success' | 'error'
          message: '',
        };
      })
    );
  }, [products, vendors]);

  if (!products || products.length === 0) return null;

  const updateRowField = (productId, field, value) => {
    setRows((prev) =>
      prev.map((r) =>
        r.productId === productId ? { ...r, [field]: value } : r
      )
    );
  };

  const runRestock = async (onlyFailed = false) => {
    if (!vendorId || !batchPrefix.trim()) {
      showToast({
        variant: 'error',
        title: 'Missing Shared Fields',
        description: 'Select a Vendor and enter a Batch Prefix.',
      });
      return;
    }

    setSubmitting(true);
    let successCount = 0;
    let failCount = 0;

    for (let idx = 0; idx < rows.length; idx += 1) {
      const row = rows[idx];
      if (row.status === 'success') continue;
      if (onlyFailed && row.status !== 'error') continue;

      const count = Number(row.rollsCount);
      const lengthM = Number(row.lengthPerRoll);

      if (!Number.isInteger(count) || count < 1 || count > 50 || !Number.isFinite(lengthM) || lengthM <= 0) {
        failCount += 1;
        setRows((prev) =>
          prev.map((r) =>
            r.productId === row.productId
              ? {
                  ...r,
                  status: 'error',
                  message: 'Rolls must be 1–50 and length > 0.',
                }
              : r
          )
        );
        continue;
      }

      setRows((prev) =>
        prev.map((r) =>
          r.productId === row.productId
            ? { ...r, status: 'submitting', message: 'Submitting...' }
            : r
        )
      );

      try {
        const rollIds = buildUniqueRollIds(row.sku, count);
        const batchNumber = `${batchPrefix.trim().toUpperCase()}-${String(idx + 1).padStart(2, '0')}`;
        for (const rollId of rollIds) {
          await createRoll({
            rollId,
            productId: row.productId,
            vendorId,
            originalLengthM: lengthM,
            batchNumber,
            operatorName,
            operatorNote: `Bulk restock (${count} x ${lengthM}m) via ${batchPrefix.trim().toUpperCase()}`,
          });
        }
        successCount += 1;
        setRows((prev) =>
          prev.map((r) =>
            r.productId === row.productId
              ? {
                  ...r,
                  status: 'success',
                  message: `Added ${count} roll(s) (${(count * lengthM).toFixed(1)} m)`,
                }
              : r
          )
        );
      } catch (err) {
        failCount += 1;
        setRows((prev) =>
          prev.map((r) =>
            r.productId === row.productId
              ? {
                  ...r,
                  status: 'error',
                  message: err.message || 'Restock failed',
                }
              : r
          )
        );
      }
    }

    setSubmitting(false);
    if (successCount > 0) {
      await onCompleted?.();
    }

    showToast({
      variant: failCount > 0 ? 'warning' : 'success',
      title: 'Bulk Restock Complete',
      description: `${successCount} SKU(s) restocked, ${failCount} failed.`,
    });
  };

  const hasPending = rows.some((r) => r.status !== 'success');
  const hasFailed = rows.some((r) => r.status === 'error');
  const allSucceeded = rows.length > 0 && rows.every((r) => r.status === 'success');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Bulk Restock Low-Stock SKUs"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2">
            <PackagePlus className="h-5 w-5 text-[#FF4D1C]" />
            <div>
              <h3 className="text-lg font-bold text-[#0B0F17]">
                Bulk Restock ({rows.length} Selected SKUs)
              </h3>
              <p className="text-xs text-slate-500">
                Submits one SKU at a time via POST /api/rolls as{' '}
                <strong>{operatorName}</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] p-1.5 text-slate-500 hover:bg-slate-50"
            aria-label="Close bulk restock modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shared Vendor & Batch Prefix */}
        <div className="mt-4 grid gap-4 rounded-xl border border-[#E2E8F0] bg-[#F5F4F0] p-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Shared Vendor *
            </label>
            <select
              value={vendorId}
              disabled={submitting}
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
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Shared Batch Prefix *
            </label>
            <input
              type="text"
              value={batchPrefix}
              disabled={submitting}
              onChange={(e) => setBatchPrefix(e.target.value)}
              placeholder="BULK-20261202"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase focus:border-[#FF4D1C] focus:outline-none"
            />
          </div>
        </div>

        {/* Per-SKU Editable Rows */}
        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-[#E2E8F0]">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5 whitespace-nowrap">SKU</th>
                <th className="px-3 py-2.5">Product &amp; Shortfall</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Rolls</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Length / Roll (m)</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row) => {
                const locked = row.status === 'success' || submitting;
                return (
                  <tr
                    key={row.productId}
                    className={
                      row.status === 'success'
                        ? 'bg-emerald-50/40'
                        : row.status === 'error'
                          ? 'bg-rose-50/40'
                          : ''
                    }
                  >
                    <td className="px-3 py-2.5 font-mono font-bold whitespace-nowrap text-[#0B0F17]">
                      {row.sku}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{row.name}</p>
                      <span className="font-mono text-[11px] text-rose-700">
                        Shortfall: -{row.shortfall.toFixed(1)} m
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min="1"
                        max="50"
                        disabled={locked}
                        value={row.rollsCount}
                        onChange={(e) =>
                          updateRowField(row.productId, 'rollsCount', e.target.value)
                        }
                        aria-label={`Rolls count for ${row.sku}`}
                        className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-xs disabled:bg-slate-100"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        disabled={locked}
                        value={row.lengthPerRoll}
                        onChange={(e) =>
                          updateRowField(
                            row.productId,
                            'lengthPerRoll',
                            e.target.value
                          )
                        }
                        aria-label={`Length per roll for ${row.sku}`}
                        className="w-24 rounded border border-slate-300 px-2 py-1 font-mono text-xs disabled:bg-slate-100"
                      />
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {row.status === 'idle' && (
                        <span className="text-slate-500">Pending</span>
                      )}
                      {row.status === 'submitting' && (
                        <span className="inline-flex items-center gap-1 text-[#FF4D1C]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </span>
                      )}
                      {row.status === 'success' && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {row.message}
                        </span>
                      )}
                      {row.status === 'error' && (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                          <XCircle className="h-3.5 w-3.5" />
                          {row.message}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {allSucceeded ? 'Done' : 'Close'}
          </button>

          {hasFailed && !submitting && (
            <button
              type="button"
              onClick={() => runRestock(true)}
              className="btn-obsidian rounded-lg px-4 py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#FF4D1C]" />
              Retry Failed
            </button>
          )}

          {hasPending && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => runRestock(false)}
              className="btn-signal rounded-lg px-5 py-2 text-xs disabled:opacity-50"
            >
              <PackagePlus className="btn-icon h-4 w-4" />
              {submitting ? 'Submitting Bulk Restock...' : 'Submit Bulk Restock'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
