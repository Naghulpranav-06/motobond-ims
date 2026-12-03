import { AlertOctagon, Printer, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getCategoryColor } from '../../constants/catalog.js';
import { useToast } from '../ToastProvider.jsx';
import RollTagModal from '../employee/RollTagModal.jsx';

const FLEET_FILTERS = ['All', 'Full Master', 'Partially Cut', 'Damaged', 'Depleted'];

function matchesFleetFilter(roll, filter) {
  if (filter === 'All') return true;
  if (filter === 'Damaged') return roll.status === 'Damaged';
  if (filter === 'Depleted') {
    return roll.status === 'Depleted' || roll.remainingLengthM <= 0;
  }
  if (filter === 'Partially Cut') {
    return (
      roll.status === 'Available' &&
      roll.remainingLengthM > 0 &&
      roll.remainingLengthM < roll.originalLengthM
    );
  }
  if (filter === 'Full Master') {
    return (
      roll.status === 'Available' &&
      roll.remainingLengthM >= roll.originalLengthM
    );
  }
  return true;
}

export default function RollStatusViewTab({
  rolls,
  rollStatusFilter = 'All',
  onChangeRollStatusFilter,
  onToggleRollStatus,
}) {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [togglingId, setTogglingId] = useState('');
  const [tagRoll, setTagRoll] = useState(null);
  const [visibleCount, setVisibleCount] = useState(50);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rolls.filter((roll) => {
      if (!matchesFleetFilter(roll, rollStatusFilter)) return false;
      if (q) {
        const hay = `${roll.rollId} ${roll.batchNumber} ${roll.productId?.sku || ''} ${roll.productId?.name || ''} ${roll.vendorId?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rolls, rollStatusFilter, search]);

  const visible = filtered.slice(0, visibleCount);

  const handleToggle = async (roll) => {
    const nextStatus = roll.status === 'Damaged' ? 'Available' : 'Damaged';
    setTogglingId(roll.rollId);
    try {
      await onToggleRollStatus(
        roll.rollId,
        nextStatus,
        `Admin roll-level inspection toggle on ${roll.rollId}`
      );
      showToast({
        variant: nextStatus === 'Damaged' ? 'warning' : 'success',
        title: `${roll.rollId} marked ${nextStatus}`,
      });
    } catch (err) {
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
    <div className="space-y-4">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {FLEET_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                onChangeRollStatusFilter(status);
                setVisibleCount(50);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                rollStatusFilter === status
                  ? 'bg-[#0B0F17] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(50);
            }}
            placeholder="Search rolls by Roll ID, SKU, batch number, or vendor..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm focus:border-[#FF4D1C] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
              <tr>
                <th className="min-w-[130px] px-4 py-3 whitespace-nowrap">Roll ID</th>
                <th className="min-w-[120px] px-4 py-3 whitespace-nowrap">SKU</th>
                <th className="px-4 py-3">Product</th>
                <th className="min-w-[135px] px-4 py-3 whitespace-nowrap">Category</th>
                <th className="px-4 py-3 whitespace-nowrap">Remaining / Orig</th>
                <th className="px-4 py-3 whitespace-nowrap">Batch &amp; Vendor</th>
                <th className="px-4 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visible.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No rolls match the selected fleet status filter.
                  </td>
                </tr>
              ) : (
                visible.map((roll) => {
                  const isDamaged = roll.status === 'Damaged';
                  const catColor = getCategoryColor(roll.productId?.category);
                  return (
                    <tr key={roll.rollId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-[#0B0F17]">
                        {roll.rollId}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-700">
                        {roll.productId?.sku || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-900">
                        {roll.productId?.name || 'Tape Product'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${catColor.badge}`}
                        >
                          {roll.productId?.category || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap tabular-nums">
                        <strong>{roll.remainingLengthM}</strong> /{' '}
                        {roll.originalLengthM} m
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <span className="font-mono">{roll.batchNumber}</span>
                        <span className="block text-[11px] text-slate-400">
                          {roll.vendorId?.name || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                            isDamaged
                              ? 'bg-rose-50 text-rose-700 ring-rose-600/20'
                              : roll.status === 'Depleted'
                                ? 'bg-slate-100 text-slate-600 ring-slate-500/20'
                                : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                          }`}
                        >
                          {roll.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setTagRoll(roll)}
                            className="rounded-lg border border-[#E2E8F0] p-1.5 text-slate-600 hover:bg-slate-100"
                            title={`Print tag for ${roll.rollId}`}
                            aria-label={`Print tag for ${roll.rollId}`}
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={togglingId === roll.rollId}
                            onClick={() => handleToggle(roll)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                              isDamaged
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            }`}
                          >
                            {isDamaged ? (
                              <>
                                <RotateCcw className="h-3.5 w-3.5" />
                                Restore
                              </>
                            ) : (
                              <>
                                <AlertOctagon className="h-3.5 w-3.5" />
                                Mark Damaged
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {visibleCount < filtered.length && (
          <div className="border-t border-[#E2E8F0] bg-slate-50 px-4 py-3 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 50)}
              className="text-xs font-semibold text-[#FF4D1C] hover:underline"
            >
              Show 50 more rolls ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {tagRoll && (
        <RollTagModal roll={tagRoll} onClose={() => setTagRoll(null)} />
      )}
    </div>
  );
}
