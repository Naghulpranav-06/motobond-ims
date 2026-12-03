import YieldCalculator from '../YieldCalculator.jsx';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Layers,
  Loader2,
  Plus,
  Printer,
  Scissors,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchRolls } from '../../services/rollsApi.js';
import { allocateBatchCuts } from '../../utils/cutAllocator.js';
import { useToast } from '../ToastProvider.jsx';
import RollTagModal from './RollTagModal.jsx';
import TapeRollVisualizer from './TapeRollVisualizer.jsx';

export default function TapeCuttingTab({
  products,
  initialProductId = '',
  initialRollId = '',
  onCutRoll,
}) {
  const { showToast } = useToast();
  const [mode, setMode] = useState('single');
  const [productId, setProductId] = useState(initialProductId);
  const [productRolls, setProductRolls] = useState([]);
  const [loadingRolls, setLoadingRolls] = useState(false);

  const [cutLengthInput, setCutLengthInput] = useState('');
  const [manualRollId, setManualRollId] = useState(initialRollId);
  const [operatorNote, setOperatorNote] = useState('');
  const [cutSuccess, setCutSuccess] = useState(null);

  const [workOrderNote, setWorkOrderNote] = useState('');
  const [batchCuts, setBatchCuts] = useState([
    { id: 'cut-1', cutLength: '' },
    { id: 'cut-2', cutLength: '' },
  ]);
  const [batchSuccess, setBatchSuccess] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [tagTarget, setTagTarget] = useState(null);

  useEffect(() => {
    if (initialProductId) {
      setProductId(initialProductId);
    }
  }, [initialProductId]);

  useEffect(() => {
    if (initialRollId) {
      setMode('single');
      setManualRollId(initialRollId);
    }
  }, [initialRollId]);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === productId) || null,
    [products, productId]
  );

  const loadRollsForProduct = useCallback(async (targetProductId) => {
    if (!targetProductId) {
      setProductRolls([]);
      return;
    }
    setLoadingRolls(true);
    setError('');
    try {
      const data = await fetchRolls({ productId: targetProductId, limit: 500 });
      setProductRolls(data.rolls || []);
    } catch (err) {
      setError(err.message || 'Failed to load rolls for selected product.');
    } finally {
      setLoadingRolls(false);
    }
  }, []);

  useEffect(() => {
    if (!initialRollId) {
      setManualRollId('');
    }
    setCutSuccess(null);
    setBatchSuccess(null);
    loadRollsForProduct(productId);
  }, [productId, loadRollsForProduct, initialRollId]);

  const parsedCutLength = Number(cutLengthInput);
  const hasValidPositiveCut =
    cutLengthInput !== '' &&
    Number.isFinite(parsedCutLength) &&
    parsedCutLength > 0;

  // Best-Fit Roll: smallest Available roll with remainingLengthM >= cutLength
  const bestFitRoll = useMemo(() => {
    if (!hasValidPositiveCut) return null;
    const candidates = productRolls
      .filter(
        (roll) =>
          roll.status === 'Available' &&
          roll.remainingLengthM >= parsedCutLength
      )
      .sort((a, b) => a.remainingLengthM - b.remainingLengthM);

    return candidates[0] || null;
  }, [productRolls, hasValidPositiveCut, parsedCutLength]);

  // Keep a roll highlighted for the live SVG visualizer even before cutLength is typed
  const activeRoll = useMemo(() => {
    if (manualRollId) {
      const picked = productRolls.find((r) => r.rollId === manualRollId);
      if (picked && picked.status === 'Available') return picked;
    }
    if (bestFitRoll) return bestFitRoll;
    const firstAvailable = productRolls
      .filter((r) => r.status === 'Available' && r.remainingLengthM > 0)
      .sort((a, b) => a.remainingLengthM - b.remainingLengthM)[0];
    return firstAvailable || null;
  }, [manualRollId, productRolls, bestFitRoll]);

  const cutValidationError = useMemo(() => {
    if (cutLengthInput === '') return '';
    if (!Number.isFinite(parsedCutLength) || parsedCutLength <= 0) {
      return 'Cut length must be greater than 0.';
    }
    if (!activeRoll) {
      return 'No Available roll has enough remainingLengthM for this cut.';
    }
    if (activeRoll.status === 'Damaged') {
      return `Roll ${activeRoll.rollId} is Damaged and cannot be cut.`;
    }
    if (parsedCutLength > activeRoll.remainingLengthM) {
      return `Cut blocked: ${parsedCutLength} m exceeds remainingLengthM (${activeRoll.remainingLengthM} m) on ${activeRoll.rollId}.`;
    }
    return '';
  }, [cutLengthInput, parsedCutLength, activeRoll]);

  const hasInvalidBatchInput = useMemo(
    () =>
      batchCuts.some((item) => {
        if (item.cutLength === '') return false;
        const val = Number(item.cutLength);
        return !Number.isFinite(val) || val <= 0;
      }),
    [batchCuts]
  );

  const nonEmptyBatchCuts = useMemo(
    () => batchCuts.filter((item) => item.cutLength !== ''),
    [batchCuts]
  );

  const batchPlan = useMemo(
    () => allocateBatchCuts(productRolls, nonEmptyBatchCuts),
    [productRolls, nonEmptyBatchCuts]
  );

  const handleConfirmSingleCut = async (e) => {
    e.preventDefault();
    setError('');
    setCutSuccess(null);

    if (!activeRoll || !hasValidPositiveCut || cutValidationError) {
      setError(cutValidationError || 'Select a product and valid cut length.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onCutRoll(activeRoll.rollId, {
        cutLength: parsedCutLength,
        operatorNote: operatorNote.trim(),
      });
      setCutSuccess({
        roll: result.roll,
        cutLength: parsedCutLength,
      });
      showToast({
        variant: 'success',
        title: `Cut ${parsedCutLength} m from ${result.roll.rollId}`,
        description: `Remaining: ${result.roll.remainingLengthM} m (${result.roll.status})`,
      });
      setCutLengthInput('');
      setOperatorNote('');
      setManualRollId('');
      await loadRollsForProduct(productId);
    } catch (err) {
      setError(err.message || 'Cut request failed.');
      showToast({
        variant: 'error',
        title: 'Cut Blocked',
        description: err.message || 'Unable to execute cut.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmBatchCut = async (e) => {
    e.preventDefault();
    setError('');
    setBatchSuccess(null);

    if (!productId || nonEmptyBatchCuts.length === 0) {
      setError('Select a product and add at least one valid cut length.');
      return;
    }
    if (hasInvalidBatchInput) {
      setError('Every cut length must be greater than 0.');
      return;
    }
    if (batchPlan.hasUnallocated) {
      setError('One or more cuts exceed remaining capacity on Available rolls.');
      return;
    }

    setSubmitting(true);
    const executed = [];
    const updatedRollsMap = new Map();

    try {
      for (const alloc of batchPlan.allocations) {
        const result = await onCutRoll(alloc.rollId, {
          cutLength: alloc.cutLength,
          operatorNote:
            workOrderNote.trim() ||
            `Work Order Batch Cut #${alloc.order} (${alloc.cutLength}m)`,
        });
        executed.push({
          ...alloc,
          newRemaining: result.roll.remainingLengthM,
          status: result.roll.status,
        });
        updatedRollsMap.set(result.roll.rollId, result.roll);
      }

      setBatchSuccess({
        executed,
        updatedRolls: Array.from(updatedRollsMap.values()),
        totalCutMetres: batchPlan.totalCutMetres,
      });
      showToast({
        variant: 'success',
        title: `Work Order Completed (${executed.length} cuts)`,
        description: `Total deducted: ${batchPlan.totalCutMetres} m across ${updatedRollsMap.size} roll(s).`,
      });
      setBatchCuts([
        { id: `cut-${Date.now()}-1`, cutLength: '' },
        { id: `cut-${Date.now()}-2`, cutLength: '' },
      ]);
      setWorkOrderNote('');
      await loadRollsForProduct(productId);
    } catch (err) {
      setError(`Batch stopped after ${executed.length} cut(s): ${err.message}`);
      showToast({
        variant: 'error',
        title: 'Work Order Interrupted',
        description: err.message,
      });
      await loadRollsForProduct(productId);
    } finally {
      setSubmitting(false);
    }
  };

  const addBatchRow = () => {
    setBatchCuts((prev) => [
      ...prev,
      { id: `cut-${Date.now()}-${prev.length + 1}`, cutLength: '' },
    ]);
  };

  const updateBatchRow = (id, value) => {
    setBatchCuts((prev) =>
      prev.map((row) => (row.id === id ? { ...row, cutLength: value } : row))
    );
  };

  const removeBatchRow = (id) => {
    setBatchCuts((prev) =>
      prev.length > 1 ? prev.filter((row) => row.id !== id) : prev
    );
  };

  const sortedDisplayRolls = useMemo(() => {
    const rank = { Available: 0, Damaged: 1, Depleted: 2 };
    return [...productRolls].sort((a, b) => {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      return a.remainingLengthM - b.remainingLengthM;
    });
  }, [productRolls]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2">
          <Scissors className="h-4 w-4 text-[#FF4D1C]" />
          <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            Cutting Mode:
          </span>
          <div className="inline-flex rounded-lg bg-[#F5F4F0] p-1 ring-1 ring-[#E2E8F0]">
            <button
              type="button"
              onClick={() => {
                setMode('single');
                setError('');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'single'
                  ? 'bg-[#0B0F17] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B0F17]'
              }`}
            >
              Single Cut
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('batch');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'batch'
                  ? 'bg-[#0B0F17] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B0F17]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-emerald-400" />
              Batch Work Order Optimizer
            </button>
          </div>
        </div>

        <span className="text-xs text-slate-500">
          Prioritizes partially cut Available rolls; locks Damaged &amp; over-cuts.
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="mb-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              1. Select Tape Product *
            </label>
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none"
            >
              <option value="">Choose a product SKU to cut...</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.sku} — {product.name} (
                  {Number(product.availableLengthM || 0).toFixed(1)}m avail)
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="mb-5">
              <YieldCalculator
                standardRollLengthM={selectedProduct.standardRollLengthM}
                rolls={productRolls}
                availableLengthM={selectedProduct.availableLengthM}
                sellingPrice={selectedProduct.sellingPrice}
                showCost
              />
            </div>
          )}

          {mode === 'single' ? (
            <form onSubmit={handleConfirmSingleCut} className="space-y-5">
              {selectedProduct && productRolls.length > 0 && (
                <div>
                  <label
                    htmlFor="manual-roll-select"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Roll Selection (Best-fit by default)
                  </label>
                  <select
                    id="manual-roll-select"
                    value={manualRollId || activeRoll?.rollId || ''}
                    onChange={(e) => setManualRollId(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF4D1C] focus:outline-none"
                  >
                    {productRolls.map((r) => {
                      const isDisabled =
                        r.status !== 'Available' || r.remainingLengthM <= 0;
                      const isBest = bestFitRoll?.rollId === r.rollId;
                      return (
                        <option
                          key={r.rollId}
                          value={r.rollId}
                          disabled={isDisabled}
                        >
                          {r.rollId} — {r.remainingLengthM} m — Batch:{' '}
                          {r.batchNumber}
                          {isBest ? ' (Best-Fit)' : ''}
                          {r.status !== 'Available' ? ` [${r.status}]` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    2. Required Cutting Length (m) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    disabled={!productId}
                    value={cutLengthInput}
                    onChange={(e) => setCutLengthInput(e.target.value)}
                    placeholder="e.g. 12.5"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm focus:border-[#FF4D1C] focus:outline-none disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Operator / Job Note (Optional)
                  </label>
                  <input
                    type="text"
                    disabled={!productId}
                    value={operatorNote}
                    onChange={(e) => setOperatorNote(e.target.value)}
                    placeholder="Station 3 / Work Order #482"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none disabled:bg-slate-50"
                  />
                </div>
              </div>

              <TapeRollVisualizer
                roll={activeRoll}
                cutLengthInput={cutLengthInput}
                isBestFit={Boolean(
                  activeRoll && bestFitRoll?.rollId === activeRoll.rollId
                )}
              />

              {cutValidationError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  {cutValidationError}
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              {cutSuccess && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      Cut <strong className="font-mono">{cutSuccess.cutLength} m</strong>{' '}
                      from{' '}
                      <span className="font-mono font-bold">
                        {cutSuccess.roll.rollId}
                      </span>
                      . Remaining:{' '}
                      <strong className="font-mono">
                        {cutSuccess.roll.remainingLengthM} m
                      </strong>{' '}
                      (Status: <strong>{cutSuccess.roll.status}</strong>).
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTagTarget(cutSuccess.roll)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B0F17] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <Printer className="h-3.5 w-3.5 text-emerald-400" />
                    Print Roll Tag
                  </button>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !activeRoll ||
                    !hasValidPositiveCut ||
                    Boolean(cutValidationError)
                  }
                  className="btn-signal rounded-lg px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Scissors className="btn-icon h-4 w-4" />
                  {submitting
                    ? 'Executing Atomic Cut...'
                    : 'Confirm Precision Cut'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleConfirmBatchCut} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  2. Work Order Reference / Note
                </label>
                <input
                  type="text"
                  disabled={!productId}
                  value={workOrderNote}
                  onChange={(e) => setWorkOrderNote(e.target.value)}
                  placeholder="WO-2026-884 / Door Harness Line 2"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#FF4D1C] focus:outline-none disabled:bg-slate-50"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    3. Required Cut Lengths (m)
                  </span>
                  <button
                    type="button"
                    disabled={!productId}
                    onClick={addBatchRow}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#0B0F17] hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#FF4D1C]" />
                    Add Cut
                  </button>
                </div>

                <div className="space-y-2">
                  {batchCuts.map((row, idx) => (
                    <div key={row.id} className="flex items-center gap-2">
                      <span className="w-16 font-mono text-xs font-semibold text-slate-500">
                        Cut #{idx + 1}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        disabled={!productId}
                        value={row.cutLength}
                        onChange={(e) => updateBatchRow(row.id, e.target.value)}
                        placeholder="Length (m), e.g. 12"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#FF4D1C] focus:outline-none disabled:bg-slate-50"
                      />
                      <button
                        type="button"
                        disabled={batchCuts.length <= 1}
                        onClick={() => removeBatchRow(row.id)}
                        className="rounded-lg border border-[#E2E8F0] p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                        aria-label={`Remove cut #${idx + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {nonEmptyBatchCuts.length > 0 && productId && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F4F0] p-4">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                    <span className="text-xs font-bold text-[#0B0F17]">
                      First-Fit Decreasing Allocation Preview
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#FF4D1C]">
                      Total: {batchPlan.totalCutMetres} m across{' '}
                      {batchPlan.rollRemnants.length} roll(s)
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    {batchPlan.allocations.map((alloc) => (
                      <div
                        key={alloc.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                          alloc.unallocated
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-[#E2E8F0] bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-500">
                            Cut #{alloc.order} ({alloc.cutLength} m)
                          </span>
                          <span>&rarr;</span>
                          {alloc.unallocated ? (
                            <span className="font-semibold">{alloc.reason}</span>
                          ) : (
                            <>
                              <span className="font-mono font-bold text-[#0B0F17]">
                                {alloc.rollId}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                                  alloc.isPartialRoll
                                    ? 'bg-amber-50 text-amber-800 ring-amber-600/20'
                                    : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                }`}
                              >
                                {alloc.isPartialRoll ? 'Partial Roll' : 'Master Roll'}
                              </span>
                            </>
                          )}
                        </div>

                        {!alloc.unallocated && (
                          <span className="font-mono font-semibold text-slate-700">
                            {alloc.beforeM} m &rarr;{' '}
                            <strong className="text-emerald-700">
                              {alloc.afterM} m remnant
                            </strong>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasInvalidBatchInput && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                  All entered cut lengths must be positive numbers (&gt; 0).
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              {batchSuccess && (
                <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Executed {batchSuccess.executed.length} cut(s) totaling{' '}
                    <span className="font-mono">{batchSuccess.totalCutMetres} m</span>!
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {batchSuccess.updatedRolls.map((updatedRoll) => (
                      <button
                        key={updatedRoll.rollId}
                        type="button"
                        onClick={() => setTagTarget(updatedRoll)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B0F17] px-3 py-1.5 font-mono text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <Printer className="h-3.5 w-3.5 text-emerald-400" />
                        Print {updatedRoll.rollId} ({updatedRoll.remainingLengthM}m)
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !productId ||
                    nonEmptyBatchCuts.length === 0 ||
                    hasInvalidBatchInput ||
                    batchPlan.hasUnallocated
                  }
                  className="btn-signal rounded-lg px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Layers className="btn-icon h-4 w-4" />
                  {submitting
                    ? 'Executing Work Order...'
                    : `Execute ${nonEmptyBatchCuts.length} Batch Cut(s)`}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Candidate Rolls Panel */}
        <aside className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-5">
          <h4 className="text-sm font-bold text-[#0B0F17]">
            Product Rolls (Sorted Best-Fit First)
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Damaged and Depleted rolls are locked. Click any Available roll to
            inspect its live SVG gauge or print its thermal tag.
          </p>

          <div className="mt-4">
            {!productId ? (
              <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                Select a product on the left to inspect candidate rolls.
              </p>
            ) : loadingRolls ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-[#FF4D1C]" />
                Loading product rolls...
              </div>
            ) : sortedDisplayRolls.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                No rolls registered for this product.
              </p>
            ) : (
              <div className="max-h-[450px] space-y-2 overflow-y-auto pr-1">
                {sortedDisplayRolls.map((roll) => {
                  const isDamaged = roll.status === 'Damaged';
                  const isDepleted = roll.status === 'Depleted';
                  const isPartial =
                    roll.status === 'Available' &&
                    roll.remainingLengthM < roll.originalLengthM;
                  const tooShort =
                    mode === 'single' &&
                    hasValidPositiveCut &&
                    roll.remainingLengthM < parsedCutLength;
                  const disabled = isDamaged || isDepleted || tooShort;
                  const isSelected =
                    mode === 'single' && activeRoll?.rollId === roll.rollId;
                  const isBestFit =
                    mode === 'single' && bestFitRoll?.rollId === roll.rollId;

                  return (
                    <div
                      key={roll.rollId}
                      className={`rounded-xl border p-3 transition-all ${
                        isDamaged
                          ? 'border-rose-200 bg-rose-50/70 opacity-80'
                          : disabled
                            ? 'border-[#E2E8F0] bg-slate-50 opacity-65'
                            : isSelected
                              ? 'border-[#FF4D1C] bg-blue-50/60 ring-1 ring-[#FF4D1C]'
                              : 'border-[#E2E8F0] bg-white hover:-translate-y-0.5 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={disabled || mode === 'batch'}
                          onClick={() => setManualRollId(roll.rollId)}
                          className="flex flex-1 flex-wrap items-center gap-1.5 text-left disabled:cursor-default"
                        >
                          <span className="font-mono text-xs font-bold text-[#0B0F17]">
                            {roll.rollId}
                          </span>
                          {isBestFit && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                              BEST FIT
                            </span>
                          )}
                          {isPartial && !isBestFit && (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-inset ring-amber-600/20">
                              PARTIAL
                            </span>
                          )}
                          {isDamaged && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                              <Ban className="h-3 w-3" />
                              DAMAGED
                            </span>
                          )}
                          {isDepleted && (
                            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                              DEPLETED
                            </span>
                          )}
                        </button>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#0B0F17]">
                            {roll.remainingLengthM} / {roll.originalLengthM} m
                          </span>
                          <button
                            type="button"
                            onClick={() => setTagTarget(roll)}
                            className="rounded-md border border-[#E2E8F0] p-1 text-slate-600 hover:bg-slate-100 hover:text-[#0B0F17]"
                            title={`Print tag for ${roll.rollId}`}
                            aria-label={`Print roll tag for ${roll.rollId}`}
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Batch <span className="font-mono">{roll.batchNumber}</span>{' '}
                        &bull; {roll.vendorId?.name || 'Vendor'}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {tagTarget && (
        <RollTagModal
          roll={tagTarget}
          product={selectedProduct}
          onClose={() => setTagTarget(null)}
        />
      )}
    </div>
  );
}
