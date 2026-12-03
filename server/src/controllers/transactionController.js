import Transaction from '../models/Transaction.js';

export async function listTransactions(req, res, next) {
  try {
    const filter = {};
    if (req.query.type) {
      filter.type = req.query.type;
    }
    if (req.query.rollId) {
      filter.rollId = String(req.query.rollId).trim().toUpperCase();
    }
    if (req.query.productId) {
      filter.productId = req.query.productId;
    }
    if (req.query.vendorId) {
      filter.vendorId = req.query.vendorId;
    }

    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);

    const transactions = await Transaction.find(filter)
      .populate('productId', 'name sku category')
      .populate('vendorId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ transactions });
  } catch (error) {
    next(error);
  }
}

/**
 * Additive read-only endpoint returning daily movement aggregates for KPI sparklines.
 * Supports ?range=7D|30D|ALL. Returns real buckets only (never fabricated).
 */
export async function getTransactionSparklines(req, res, next) {
  try {
    const range = String(req.query.range || '30D').toUpperCase();
    const match = {};

    if (range === '7D' || range === '30D') {
      const days = range === '7D' ? 7 : 30;
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      match.createdAt = { $gte: since };
    }

    const buckets = await Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          netLengthDeltaM: { $sum: '$lengthDeltaM' },
          receiptRolls: {
            $sum: { $cond: [{ $eq: ['$type', 'RECEIPT'] }, 1, 0] },
          },
          cutMetres: {
            $sum: {
              $cond: [
                { $eq: ['$type', 'CUT'] },
                { $abs: '$lengthDeltaM' },
                0,
              ],
            },
          },
          damageEvents: {
            $sum: {
              $cond: [{ $eq: ['$type', 'DAMAGE_ADJUSTMENT'] }, 1, 0],
            },
          },
          totalEvents: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      range,
      buckets: buckets.map((b) => ({
        date: b._id,
        netLengthDeltaM: Number(b.netLengthDeltaM.toFixed(2)),
        receiptRolls: b.receiptRolls,
        cutMetres: Number(b.cutMetres.toFixed(2)),
        damageEvents: b.damageEvents,
        totalEvents: b.totalEvents,
      })),
    });
  } catch (error) {
    next(error);
  }
}
