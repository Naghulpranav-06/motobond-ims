import { COMPANY_NAME } from '../constants/inventory.js';
import Product from '../models/Product.js';
import Roll from '../models/Roll.js';
import Transaction from '../models/Transaction.js';
import Vendor from '../models/Vendor.js';
import { buildRollLookupQuery, createHttpError } from '../utils/httpError.js';
import { executeAtomicCut } from '../utils/atomicCut.js';

function resolveOperatorName(rawName, fallback = 'Floor Operator') {
  const cleaned = String(rawName ?? '').trim().slice(0, 60);
  return cleaned || fallback;
}

/**
 * List rolls with optional filters. Always computes summary excluding Damaged rolls from available stock.
 */
export async function listRolls(req, res, next) {
  try {
    const filter = {};
    if (req.query.availableOnly === 'true') {
      filter.status = 'Available';
      filter.remainingLengthM = { $gt: 0 };
    } else if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.productId) {
      filter.productId = req.query.productId;
    }
    if (req.query.vendorId) {
      filter.vendorId = req.query.vendorId;
    }
    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), 'i');
      filter.$or = [{ rollId: regex }, { batchNumber: regex }];
    }

    const limit = Math.min(Math.max(Number(req.query.limit) || 200, 1), 1000);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const skip = (page - 1) * limit;

    const [rolls, totalMatching, aggregateStats] = await Promise.all([
      Roll.find(filter)
        .populate('productId', 'name sku category widthMm thicknessMm brand')
        .populate('vendorId', 'name contactPerson')
        .sort({ receivedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Roll.countDocuments(filter),
      Roll.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalRemainingM: { $sum: '$remainingLengthM' },
          },
        },
      ]),
    ]);

    const statsByStatus = Object.fromEntries(
      aggregateStats.map((item) => [item._id, item])
    );

    const availableStats = statsByStatus.Available || {
      count: 0,
      totalRemainingM: 0,
    };
    const damagedStats = statsByStatus.Damaged || { count: 0 };
    const depletedStats = statsByStatus.Depleted || { count: 0 };

    const summary = {
      company: COMPANY_NAME,
      totalRolls:
        (availableStats.count || 0) +
        (damagedStats.count || 0) +
        (depletedStats.count || 0),
      availableRollCount: availableStats.count || 0,
      availableTotalLengthM: Number(
        (availableStats.totalRemainingM || 0).toFixed(2)
      ),
      damagedRollCount: damagedStats.count || 0,
      depletedRollCount: depletedStats.count || 0,
      matchingCount: totalMatching,
      page,
      limit,
    };

    res.json({ summary, rolls });
  } catch (error) {
    next(error);
  }
}

export async function getRoll(req, res, next) {
  try {
    const roll = await Roll.findOne(buildRollLookupQuery(req.params.rollId))
      .populate('productId')
      .populate('vendorId');
    if (!roll) {
      throw createHttpError(404, `Roll "${req.params.rollId}" not found.`);
    }
    res.json(roll);
  } catch (error) {
    next(error);
  }
}

/**
 * Register a new individual Roll and log a RECEIPT Transaction.
 */
export async function createRoll(req, res, next) {
  try {
    const {
      rollId,
      productId,
      vendorId,
      originalLengthM,
      batchNumber,
      receivedAt,
      operatorNote,
      operatorName,
    } = req.body;

    const normalizedId = String(rollId || '').trim().toUpperCase();
    const parsedLength = Number(originalLengthM);

    if (!normalizedId || !productId || !vendorId || !batchNumber) {
      throw createHttpError(
        400,
        'rollId, productId, vendorId, originalLengthM, and batchNumber are required.'
      );
    }
    if (!Number.isFinite(parsedLength) || parsedLength <= 0) {
      throw createHttpError(400, 'originalLengthM must be greater than 0.');
    }

    const [product, vendor, existing] = await Promise.all([
      Product.findById(productId),
      Vendor.findById(vendorId),
      Roll.findOne({ rollId: normalizedId }),
    ]);

    if (!product) {
      throw createHttpError(404, 'Referenced productId not found.');
    }
    if (!vendor) {
      throw createHttpError(404, 'Referenced vendorId not found.');
    }
    if (existing) {
      throw createHttpError(
        409,
        `Roll ID "${normalizedId}" already exists at ${COMPANY_NAME}.`
      );
    }

    const roll = await Roll.create({
      rollId: normalizedId,
      productId,
      vendorId,
      originalLengthM: parsedLength,
      remainingLengthM: parsedLength,
      status: 'Available',
      batchNumber: String(batchNumber).trim().toUpperCase(),
      receivedAt: receivedAt ? new Date(receivedAt) : new Date(),
    });

    const transaction = await Transaction.create({
      type: 'RECEIPT',
      productId: roll.productId,
      rollId: roll.rollId,
      vendorId: roll.vendorId,
      lengthDeltaM: parsedLength,
      previousLengthM: 0,
      newLengthM: parsedLength,
      operatorName: resolveOperatorName(operatorName, 'Floor Operator'),
      operatorNote:
        String(operatorNote || '').trim() ||
        `Received roll ${roll.rollId} (Batch ${roll.batchNumber})`,
    });

    res.status(201).json({ roll, transaction });
  } catch (error) {
    next(error);
  }
}

/**
 * Atomically deduct cutLength from the exact Roll, mark Depleted if 0,
 * throw 400 if cutLength > remainingLengthM or status is Damaged, and log a CUT Transaction.
 */
export async function cutFromRoll(req, res, next) {
  try {
    const operatorNote = String(req.body.operatorNote || '').trim();
    const operatorName = resolveOperatorName(
      req.body.operatorName,
      'Floor Operator'
    );

    const { roll, transaction } = await executeAtomicCut({
      rollId: req.params.rollId,
      cutLengthRaw: req.body.cutLength,
      operatorName,
      operatorNote,
    });

    res.json({ roll, transaction });
  } catch (error) {
    next(error);
  }
}

/**
 * Update roll status (Available or Damaged) and log a DAMAGE_ADJUSTMENT Transaction.
 */
export async function updateRollStatus(req, res, next) {
  try {
    const { status, operatorNote, operatorName } = req.body;

    if (!['Available', 'Damaged'].includes(status)) {
      throw createHttpError(
        400,
        'Status must be either "Available" or "Damaged".'
      );
    }

    const lookup = buildRollLookupQuery(req.params.rollId);
    const isMarkingDamaged = status === 'Damaged';
    const expectedCurrentStatus = isMarkingDamaged ? 'Available' : 'Damaged';

    const updatePipeline = isMarkingDamaged
      ? [{ $set: { status: 'Damaged', updatedAt: new Date() } }]
      : [
          {
            $set: {
              status: {
                $cond: [
                  { $gt: ['$remainingLengthM', 0] },
                  'Available',
                  'Depleted',
                ],
              },
              updatedAt: new Date(),
            },
          },
        ];

    const roll = await Roll.findOneAndUpdate(
      { ...lookup, status: expectedCurrentStatus },
      updatePipeline,
      { new: true, updatePipeline: true }
    );

    if (!roll) {
      const existing = await Roll.findOne(lookup).lean();
      if (!existing) {
        throw createHttpError(404, `Roll "${req.params.rollId}" not found.`);
      }
      throw createHttpError(
        409,
        `Cannot change roll "${existing.rollId}" from ${existing.status} to ${status}.`
      );
    }

    const txType = isMarkingDamaged ? 'DAMAGE_ADJUSTMENT' : 'RESTORE';
    const transaction = await Transaction.create({
      type: txType,
      productId: roll.productId,
      rollId: roll.rollId,
      vendorId: roll.vendorId,
      lengthDeltaM: 0,
      previousLengthM: roll.remainingLengthM,
      newLengthM: roll.remainingLengthM,
      operatorName: resolveOperatorName(operatorName, 'Floor Operator'),
      operatorNote:
        String(operatorNote || '').trim() ||
        `Status changed from ${expectedCurrentStatus} to ${roll.status}`,
    });

    res.json({ roll, transaction });
  } catch (error) {
    next(error);
  }
}
