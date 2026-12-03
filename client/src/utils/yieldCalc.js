export const MIN_PART_MM = 20;
export const MAX_PART_MM = 2000;
export const DEFAULT_PART_MM = 250;

/**
 * Clamp a part length in millimetres to [20, 2000], or return null if invalid.
 */
export function clampPartLengthMm(raw) {
  if (raw === '' || raw === null || raw === undefined) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(MAX_PART_MM, Math.max(MIN_PART_MM, Math.round(n)));
}

export { formatINR as formatCurrencyUsd } from './rollIds.js';

/**
 * Pure yield and cost-per-part calculation.
 */
export function calculateYield({
  partMm,
  standardRollLengthM,
  rolls = null,
  availableLengthM = 0,
  sellingPrice = null,
  priceBasis = 'roll',
}) {
  const validPart = clampPartLengthMm(partMm);
  const rollLengthM = Number(standardRollLengthM || 0);

  if (!validPart || !Number.isFinite(rollLengthM) || rollLengthM <= 0) {
    return {
      valid: false,
      partsPerRoll: 0,
      totalPartsInStock: 0,
      isApprox: !Array.isArray(rolls),
      costPerPart: null,
      priceBasis,
      partLongerThanRoll: false,
      zeroStock: true,
    };
  }

  const rollMm = rollLengthM * 1000;
  const partLongerThanRoll = validPart > rollMm;
  const partsPerRoll = partLongerThanRoll ? 0 : Math.floor(rollMm / validPart);

  let totalPartsInStock = 0;
  const hasPerRoll = Array.isArray(rolls);
  if (hasPerRoll) {
    for (const r of rolls) {
      if (r && r.status !== 'Damaged' && Number(r.remainingLengthM) > 0) {
        totalPartsInStock += Math.floor(
          (Number(r.remainingLengthM) * 1000) / validPart
        );
      }
    }
  } else {
    const availM = Math.max(0, Number(availableLengthM || 0));
    totalPartsInStock = Math.floor((availM * 1000) / validPart);
  }

  const priceNum = Number(sellingPrice);
  const hasPrice =
    sellingPrice !== null &&
    sellingPrice !== undefined &&
    sellingPrice !== '' &&
    Number.isFinite(priceNum) &&
    priceNum > 0;

  let costPerPart = null;
  if (hasPrice) {
    if (priceBasis === 'metre') {
      costPerPart = (priceNum * validPart) / 1000;
    } else if (partsPerRoll > 0) {
      costPerPart = priceNum / partsPerRoll;
    }
  }

  return {
    valid: true,
    partsPerRoll,
    totalPartsInStock,
    isApprox: !hasPerRoll,
    costPerPart,
    hasPrice,
    priceBasis,
    partLongerThanRoll,
    zeroStock: totalPartsInStock === 0,
  };
}
