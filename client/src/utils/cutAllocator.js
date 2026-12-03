/**
 * First-Fit Decreasing (FFD) Multi-Cut Roll Allocator.
 * Prioritizes existing partially cut Available rolls before untouched full rolls
 * so master rolls are not unnecessarily fragmented. Never uses Damaged or Depleted rolls.
 */
export function allocateBatchCuts(rolls, requestedCuts) {
  const validCuts = requestedCuts
    .map((item, idx) => ({
      id: item.id || `cut-${idx + 1}`,
      order: idx + 1,
      cutLength: Number(item.cutLength),
    }))
    .filter((c) => Number.isFinite(c.cutLength) && c.cutLength > 0);

  // Build mutable roll bins from Available rolls with remainingLengthM > 0
  const bins = rolls
    .filter((r) => r.status === 'Available' && r.remainingLengthM > 0)
    .map((r) => ({
      rollId: r.rollId,
      originalLengthM: Number(r.originalLengthM),
      initialAvailableM: Number(r.remainingLengthM),
      availableM: Number(r.remainingLengthM),
      isPartial: Number(r.remainingLengthM) < Number(r.originalLengthM),
      batchNumber: r.batchNumber,
    }))
    .sort((a, b) => {
      // Partially cut rolls first, then smallest remainingLengthM first
      if (a.isPartial !== b.isPartial) return a.isPartial ? -1 : 1;
      return a.availableM - b.availableM;
    });

  // First-Fit Decreasing: sort cuts largest-first for tight packing
  const sortedCuts = [...validCuts].sort((a, b) => b.cutLength - a.cutLength);

  const allocations = [];
  for (const cut of sortedCuts) {
    const targetBin = bins.find((bin) => bin.availableM >= cut.cutLength);
    if (!targetBin) {
      allocations.push({
        ...cut,
        unallocated: true,
        reason: 'Exceeds remaining capacity on every Available roll',
      });
      continue;
    }

    const beforeM = targetBin.availableM;
    const afterM = Math.max(
      0,
      Number((beforeM - cut.cutLength).toFixed(4))
    );
    targetBin.availableM = afterM;

    allocations.push({
      ...cut,
      unallocated: false,
      rollId: targetBin.rollId,
      batchNumber: targetBin.batchNumber,
      isPartialRoll: targetBin.isPartial,
      originalLengthM: targetBin.originalLengthM,
      beforeM,
      afterM,
    });
  }

  // Restore original input order for intuitive operator display
  allocations.sort((a, b) => a.order - b.order);

  const rollRemnants = bins
    .filter((b) => b.availableM < b.initialAvailableM)
    .map((b) => ({
      rollId: b.rollId,
      originalLengthM: b.originalLengthM,
      beforeM: b.initialAvailableM,
      remnantM: b.availableM,
      isPartial: b.isPartial,
    }));

  const hasUnallocated = allocations.some((a) => a.unallocated);

  return {
    allocations,
    rollRemnants,
    hasUnallocated,
    totalCutMetres: Number(
      validCuts.reduce((sum, c) => sum + c.cutLength, 0).toFixed(2)
    ),
  };
}
