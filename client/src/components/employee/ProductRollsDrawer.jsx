import { AlertOctagon, Loader2, Printer, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { COMPANY_NAME, getCategoryColor } from '../../constants/catalog.js';
import { fetchRolls } from '../../services/rollsApi.js';
import { useToast } from '../ToastProvider.jsx';
import RollTagModal from './RollTagModal.jsx';

const STATUS_BADGES = {
  Available: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Damaged: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Depleted: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export default function ProductRollsDrawer({
  product,
  onClose,
  onToggleRollStatus,
}) {
  const { showToast } = useToast();
  const [rolls, setRolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState('');
  const [tagRoll, setTagRoll] = useState(null);

  const loadProductRolls = useCallback(async () => {
    if (!product?._id) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchRolls({ productId: product._id, limit: 500 });
      setRolls(data.rolls || []);
    } catch (err) {
      setError(err.message || 'Failed to load individual rolls.');
    } finally {
      setLoading(false);
    }
  }, [product?._id]);

  useEffect(() => {
    loadProductRolls();
  }, [loadProductRolls]);

  if (!product) return null;

  const availableRolls = rolls.filter((r) => r.status === 'Available');
  const availableMetres = availableRolls.reduce(
    (sum, r) => sum + (r.remainingLengthM || 0),
    0
  );

  const handleToggle = async (roll) => {
    const nextStatus = roll.status === 'Damaged' ? 'Available' : 'Damaged';
    setTogglingId(roll.rollId);
    setError('');
    try {
      await onToggleRollStatus(
        roll.rollId,
        nextStatus,
        `Floor inspection toggle on ${roll.rollId}`
      );
      showToast({
        variant: nextStatus === 'Damaged' ? 'warning' : 'success',
        title: `${roll.rollId} marked ${nextStatus}`,
        description:
          nextStatus === 'Damaged'
            ? 'Excluded from available stock and cutting.'
            : 'Restored to active available inventory.',
      });
      await loadProductRolls();
    } catch (err) {
      setError(err.message);
      showToast({
        variant: 'error',
        title: 'Status Update Failed',
        description: err.message,
      });
    } finally {
      setTogglingId('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Rolls for ${product.sku}`}
    >
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold whitespace-nowrap text-slate-800">
                {product.sku}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${getCategoryColor(product.category).badge}`}
              >
                {product.category}
              </span>
            </div>
            <h3 className="mt-2 text-lg font-bold text-[#0B0F17]">
              {product.name}
            </h3>
            <p className="text-xs text-slate-500">
              {COMPANY_NAME} Individual Roll Traceability &bull;{' '}
              {product.widthMm} mm &times; {product.thicknessMm} mm
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            aria-label="Close roll drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 border-b border-[#E2E8F0] bg-slate-50 px-6 py-3 text-xs">
          <div>
            <span className="text-slate-500">Total Rolls</span>
            <p className="mt-0.5 text-base font-bold text-[#0B0F17] tabular-nums">
              {rolls.length}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Available Rolls</span>
            <p className="mt-0.5 text-base font-bold text-emerald-700 tabular-nums">
              {availableRolls.length}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Available Metres (Excl. Damaged)</span>
            <p className="mt-0.5 text-base font-bold text-[#FF4D1C] tabular-nums">
              {availableMetres.toFixed(2)} m
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading individual rolls...
            </div>
          ) : rolls.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              No physical rolls registered for this SKU yet.
            </div>
          ) : (
            <div className="space-y-3">
              {rolls.map((roll) => {
                const ratio =
                  roll.originalLengthM > 0
                    ? Math.min(
                        100,
                        Math.max(
                          0,
                          (roll.remainingLengthM / roll.originalLengthM) * 100
                        )
                      )
                    : 0;
                const isDamaged = roll.status === 'Damaged';
                const isDepleted = roll.status === 'Depleted';
                const badgeClass =
                  STATUS_BADGES[roll.status] || STATUS_BADGES.Depleted;
                const barColor = isDamaged
                  ? 'bg-red-500'
                  : isDepleted
                    ? 'bg-slate-400'
                    : 'bg-emerald-500';

                return (
                  <div
                    key={roll.rollId}
                    className={`rounded-xl border p-4 transition ${
                      isDamaged
                        ? 'border-rose-200 bg-rose-50/40'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#0B0F17]">
                            {roll.rollId}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${badgeClass}`}
                          >
                            {roll.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Batch:{' '}
                          <span className="font-medium text-slate-700">
                            {roll.batchNumber}
                          </span>{' '}
                          &bull; Vendor:{' '}
                          <span className="font-medium text-slate-700">
                            {roll.vendorId?.name || 'Unknown Vendor'}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTagRoll(roll)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Print Roll Tag
                        </button>

                        <button
                          type="button"
                          disabled={togglingId === roll.rollId}
                          onClick={() => handleToggle(roll)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                            isDamaged
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          {isDamaged ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore Available
                            </>
                          ) : (
                            <>
                              <AlertOctagon className="h-3.5 w-3.5" />
                              Mark Damaged
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          Remaining Length
                        </span>
                        <span className="font-semibold text-[#0B0F17] tabular-nums">
                          {roll.remainingLengthM} m / {roll.originalLengthM} m (
                          {ratio.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {tagRoll && (
        <RollTagModal
          roll={tagRoll}
          product={product}
          onClose={() => setTagRoll(null)}
        />
      )}
    </div>
  );
}
