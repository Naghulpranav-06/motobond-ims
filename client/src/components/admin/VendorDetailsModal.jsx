import { Loader2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  formatMovementDelta,
  getMovementMeta,
} from '../../constants/catalog.js';
import { fetchRolls } from '../../services/rollsApi.js';
import { fetchTransactions } from '../../services/transactionsApi.js';

export default function VendorDetailsModal({ vendor, onClose }) {
  const [rolls, setRolls] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!vendor?._id) return;
    let cancelled = false;

    async function loadDetails() {
      setLoading(true);
      setError('');
      try {
        const [rollsData, txData] = await Promise.all([
          fetchRolls({ vendorId: vendor._id, limit: 500 }),
          fetchTransactions({ vendorId: vendor._id, limit: 300 }),
        ]);
        if (!cancelled) {
          setRolls(rollsData.rolls || []);
          setTransactions(txData.transactions || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load vendor supply history.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDetails();
    return () => {
      cancelled = true;
    };
  }, [vendor?._id]);

  const suppliedProducts = useMemo(() => {
    const map = new Map();
    for (const roll of rolls) {
      const prod = roll.productId;
      if (!prod?._id) continue;
      if (!map.has(prod._id)) {
        map.set(prod._id, {
          ...prod,
          rollCount: 0,
          undamagedMetres: 0,
        });
      }
      const entry = map.get(prod._id);
      entry.rollCount += 1;
      if (roll.status === 'Available') {
        entry.undamagedMetres += roll.remainingLengthM || 0;
      }
    }
    return Array.from(map.values());
  }, [rolls]);

  if (!vendor) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Supply details for ${vendor.name}`}
    >
      <div className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-[#0B0F17]">{vendor.name}</h3>
            <p className="text-xs text-slate-500">
              {vendor.contactPerson} &bull; {vendor.email} &bull; {vendor.phone}
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-500">
              GST/Tax ID: {vendor.gstOrTaxId} &bull; {vendor.address}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] p-2 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading vendor products, rolls, and purchase history...
            </div>
          ) : (
            <>
              {/* Supplied Products Summary */}
              <section>
                <h4 className="text-sm font-bold text-[#0B0F17]">
                  Products Supplied ({suppliedProducts.length}) &bull; Total Rolls ({rolls.length})
                </h4>
                {suppliedProducts.length === 0 ? (
                  <p className="mt-2 rounded-lg border border-dashed border-slate-300 p-4 text-xs text-slate-500">
                    No rolls recorded from this vendor yet.
                  </p>
                ) : (
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {suppliedProducts.map((prod) => (
                      <div
                        key={prod._id}
                        className="rounded-lg border border-[#E2E8F0] bg-slate-50 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-[#0B0F17]">
                            {prod.sku}
                          </span>
                          <span className="font-semibold text-emerald-700 tabular-nums">
                            {prod.undamagedMetres.toFixed(1)} m avail
                          </span>
                        </div>
                        <p className="mt-1 font-medium text-slate-800">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {prod.rollCount} roll(s) supplied
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Individual Rolls */}
              <section>
                <h4 className="text-sm font-bold text-[#0B0F17]">
                  Supplied Rolls ({rolls.length})
                </h4>
                <div className="mt-2 max-h-60 overflow-y-auto rounded-lg border border-[#E2E8F0]">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50 font-semibold text-slate-600 uppercase">
                      <tr>
                        <th className="px-3 py-2">Roll ID</th>
                        <th className="px-3 py-2">SKU</th>
                        <th className="px-3 py-2">Batch</th>
                        <th className="px-3 py-2">Remaining</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {rolls.map((roll) => (
                        <tr key={roll.rollId}>
                          <td className="px-3 py-2 font-mono font-bold text-[#0B0F17]">
                            {roll.rollId}
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-600">
                            {roll.productId?.sku || '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {roll.batchNumber}
                          </td>
                          <td className="px-3 py-2 font-semibold tabular-nums">
                            {roll.remainingLengthM} / {roll.originalLengthM} m
                          </td>
                          <td className="px-3 py-2">{roll.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Purchase & Transaction History */}
              <section>
                <h4 className="text-sm font-bold text-[#0B0F17]">
                  Vendor Purchase &amp; Stock History ({transactions.length})
                </h4>
                <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border border-[#E2E8F0]">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50 font-semibold text-slate-600 uppercase">
                      <tr>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2">Roll ID</th>
                        <th className="px-3 py-2">Delta</th>
                        <th className="px-3 py-2">Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {transactions.map((tx) => {
                        const meta = getMovementMeta(tx.type);
                        return (
                        <tr key={tx._id}>
                          <td className="px-3 py-2 text-slate-500 whitespace-nowrap tabular-nums">
                            {new Date(tx.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-3 py-2 whitespace-nowrap">
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}>
                              {meta.label}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-mono font-bold whitespace-nowrap">
                            {tx.rollId}
                          </td>
                          <td className="px-3 py-2 font-mono font-semibold whitespace-nowrap tabular-nums">
                            {formatMovementDelta(tx.lengthDeltaM)}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {tx.operatorName ? `${tx.operatorName}: ` : ''}
                            {tx.operatorNote || '—'}
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
