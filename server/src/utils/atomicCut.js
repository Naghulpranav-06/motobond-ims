import Roll from '../models/Roll.js';
import Transaction from '../models/Transaction.js';
import { createHttpError } from './httpError.js';

export function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Validate cutLength: finite number or non-empty numeric string; reject null,
 * booleans, arrays, NaN, or <= 0 after rounding to 2 decimals.
 */
export function parseCutLength(raw) {
  if (
    raw === null ||
    raw === undefined ||
    typeof raw === 'boolean' ||
    Array.isArray(raw)
  ) {
    throw createHttpError(400, 'cutLengthM must be a positive number.');
  }
  if (typeof raw === 'string' && raw.trim() === '') {
    throw createHttpError(400, 'cutLengthM must be a positive number.');
  }
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n)) {
    throw createHttpError(400, 'cutLengthM must be a valid finite number.');
  }
  const rounded = round2(n);
  if (rounded <= 0) {
    throw createHttpError(400, 'cutLengthM must be greater than 0.');
  }
  return rounded;
}

/**
 * Atomically deduct cutLength from an Available roll and log a CUT Transaction.
 * Rolls back the length/status if Transaction insertion fails.
 */
export async function executeAtomicCut({
  rollId,
  cutLengthRaw,
  operatorName = 'Floor Operator',
  operatorNote = '',
  TransactionModel = Transaction,
}) {
  const cutLength = parseCutLength(cutLengthRaw);
  const normalizedRollId = String(rollId || '').trim().toUpperCase();
  if (!normalizedRollId) {
    throw createHttpError(400, 'rollId is required.');
  }

  const updatedRoll = await Roll.findOneAndUpdate(
    {
      rollId: normalizedRollId,
      status: 'Available',
      remainingLengthM: { $gte: cutLength },
    },
    [
      {
        $set: {
          remainingLengthM: {
            $round: [{ $subtract: ['$remainingLengthM', cutLength] }, 2],
          },
          status: {
            $cond: [
              {
                $lte: [
                  { $round: [{ $subtract: ['$remainingLengthM', cutLength] }, 2] },
                  0,
                ],
              },
              'Depleted',
              'Available',
            ],
          },
          updatedAt: new Date(),
        },
      },
    ],
    { new: true, updatePipeline: true }
  );

  if (!updatedRoll) {
    const existing = await Roll.findOne({ rollId: normalizedRollId }).lean();
    if (!existing) {
      throw createHttpError(404, `Roll ${normalizedRollId} not found.`);
    }
    if (existing.status !== 'Available') {
      throw createHttpError(
        409,
        `Roll ${normalizedRollId} cannot be cut because its status is ${existing.status}.`
      );
    }
    throw createHttpError(
      400,
      `Insufficient remaining length on ${normalizedRollId}: requested ${cutLength} m, available ${existing.remainingLengthM} m.`
    );
  }

  const newLengthM = round2(updatedRoll.remainingLengthM);
  const previousLengthM = round2(newLengthM + cutLength);

  try {
    const transaction = await TransactionModel.create({
      type: 'CUT',
      productId: updatedRoll.productId,
      rollId: updatedRoll.rollId,
      vendorId: updatedRoll.vendorId,
      lengthDeltaM: -cutLength,
      previousLengthM,
      newLengthM,
      operatorName,
      operatorNote:
        operatorNote || `Cut ${cutLength} m from ${updatedRoll.rollId}`,
    });

    return { roll: updatedRoll, transaction, cutLength, previousLengthM, newLengthM };
  } catch (txErr) {
    try {
      await Roll.findOneAndUpdate(
        { rollId: updatedRoll.rollId },
        [
          {
            $set: {
              remainingLengthM: previousLengthM,
              status: previousLengthM > 0 ? 'Available' : 'Depleted',
              updatedAt: new Date(),
            },
          },
        ],
        { updatePipeline: true }
      );
    } catch (rollbackErr) {
      console.error(
        `[CRITICAL] Rollback failed for rollId=${updatedRoll.rollId} after Transaction failure:`,
        rollbackErr
      );
    }
    throw createHttpError(
      500,
      `Failed to log cut transaction for ${updatedRoll.rollId}: ${txErr.message}`
    );
  }
}

/**
 * Best-fit cut: picks smallest Available roll >= cutLength and retries up to maxRetries on contention.
 */
export async function executeBestFitCut({
  productId,
  cutLengthRaw,
  operatorName = 'Floor Operator',
  operatorNote = '',
  maxRetries = 3,
}) {
  const cutLength = parseCutLength(cutLengthRaw);
  const candidates = await Roll.find({
    productId,
    status: 'Available',
    remainingLengthM: { $gte: cutLength },
  })
    .sort({ remainingLengthM: 1 })
    .limit(maxRetries)
    .lean();

  if (candidates.length === 0) {
    throw createHttpError(
      400,
      `No Available roll has at least ${cutLength} m remaining.`
    );
  }

  let lastErr = null;
  for (const candidate of candidates) {
    try {
      return await executeAtomicCut({
        rollId: candidate.rollId,
        cutLengthRaw: cutLength,
        operatorName,
        operatorNote,
      });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || createHttpError(409, 'Best-fit cut failed due to concurrent updates.');
}

/**
 * Batch cut: all cuts succeed or already-applied cuts are rolled back.
 */
export async function executeBatchCut({
  cuts,
  operatorName = 'Floor Operator',
}) {
  const applied = [];
  try {
    for (const item of cuts) {
      const res = await executeAtomicCut({
        rollId: item.rollId,
        cutLengthRaw: item.cutLengthM,
        operatorName,
        operatorNote: item.operatorNote || '',
      });
      applied.push(res);
    }
    return applied;
  } catch (err) {
    for (const done of applied.reverse()) {
      await Roll.findOneAndUpdate(
        { rollId: done.roll.rollId },
        [
          {
            $set: {
              remainingLengthM: done.previousLengthM,
              status: done.previousLengthM > 0 ? 'Available' : 'Depleted',
              updatedAt: new Date(),
            },
          },
        ],
        { updatePipeline: true }
      ).catch((rbErr) => {
        console.error(
          `[CRITICAL] Batch rollback failed for rollId=${done.roll.rollId}:`,
          rbErr
        );
      });
    }
    throw err;
  }
}
