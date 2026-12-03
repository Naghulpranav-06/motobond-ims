import {
  AlertCircle,
  Eye,
  Loader2,
  Printer,
  QrCode,
  Scissors,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { fetchRollById } from '../../services/rollsApi.js';
import RollTagModal from './RollTagModal.jsx';

export default function QuickRollLookupBar({
  onOpenInCut,
  onInspectProduct,
}) {
  const [rollQuery, setRollQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [foundRoll, setFoundRoll] = useState(null);
  const [error, setError] = useState('');
  const [tagRoll, setTagRoll] = useState(null);

  const handleLookup = async (e) => {
    e.preventDefault();
    const cleaned = rollQuery.trim().toUpperCase();
    if (!cleaned) return;

    setSearching(true);
    setError('');
    setFoundRoll(null);
    try {
      const roll = await fetchRollById(cleaned);
      setFoundRoll(roll);
    } catch (err) {
      setError(err.message || `Roll "${cleaned}" not found.`);
    } finally {
      setSearching(false);
    }
  };

  const clearResult = () => {
    setFoundRoll(null);
    setError('');
    setRollQuery('');
  };

  const isDamaged = foundRoll?.status === 'Damaged';
  const isDepleted = foundRoll?.status === 'Depleted';

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
      <form
        onSubmit={handleLookup}
        className="flex flex-wrap items-center gap-3"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-[#0B0F17]">
          <QrCode className="h-4 w-4 text-[#FF4D1C]" />
          <span>Quick Roll ID Scan / Lookup:</span>
        </div>

        <div className="relative min-w-[230px] flex-1">
          <input
            type="text"
            value={rollQuery}
            onChange={(e) => setRollQuery(e.target.value)}
            placeholder="Enter or scan Roll ID (e.g. MB-1001-R01)"
            aria-label="Quick Roll ID lookup"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase placeholder:font-sans placeholder:normal-case focus:border-[#FF4D1C] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={searching || !rollQuery.trim()}
          className="btn-obsidian rounded-lg px-4 py-2 text-xs disabled:opacity-50"
        >
          {searching ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF4D1C]" />
          ) : (
            <QrCode className="btn-icon h-3.5 w-3.5 text-[#FF4D1C]" />
          )}
          {searching ? 'Scanning...' : 'Lookup Roll'}
        </button>

        {(foundRoll || error) && (
          <button
            type="button"
            onClick={clearResult}
            className="rounded-lg border border-[#E2E8F0] p-2 text-slate-500 hover:bg-slate-50"
            aria-label="Clear quick scan result"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {foundRoll && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 text-xs">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#0B0F17]">
                {foundRoll.rollId}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ring-1 ring-inset ${
                  isDamaged
                    ? 'bg-rose-50 text-rose-700 ring-rose-600/20'
                    : isDepleted
                      ? 'bg-slate-100 text-slate-600 ring-slate-500/20'
                      : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                }`}
              >
                {foundRoll.status}
              </span>
              <span className="font-mono text-slate-600">
                {foundRoll.productId?.sku}
              </span>
            </div>
            <p className="mt-1 font-semibold text-slate-800">
              {foundRoll.productId?.name}
            </p>
            <p className="mt-0.5 text-slate-600 tabular-nums">
              Remaining: <strong>{foundRoll.remainingLengthM} m</strong> /{' '}
              {foundRoll.originalLengthM} m &bull; Batch:{' '}
              <strong>{foundRoll.batchNumber}</strong> &bull; Vendor:{' '}
              {foundRoll.vendorId?.name || '—'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isDamaged || isDepleted}
              onClick={() =>
                onOpenInCut(foundRoll.productId?._id, foundRoll.rollId)
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF4D1C] px-3 py-1.5 font-semibold text-white hover:bg-[#E03E10] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Scissors className="h-3.5 w-3.5" />
              Cut This Roll
            </button>

            {foundRoll.productId && (
              <button
                type="button"
                onClick={() => onInspectProduct(foundRoll.productId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Inspect Product Rolls
              </button>
            )}

            <button
              type="button"
              onClick={() => setTagRoll(foundRoll)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B0F17] px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5 text-emerald-400" />
              Print Roll Tag
            </button>
          </div>
        </div>
      )}

      {tagRoll && (
        <RollTagModal roll={tagRoll} onClose={() => setTagRoll(null)} />
      )}
    </section>
  );
}
