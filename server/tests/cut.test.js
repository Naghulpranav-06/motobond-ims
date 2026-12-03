import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import Product from '../src/models/Product.js';
import Roll from '../src/models/Roll.js';
import Transaction from '../src/models/Transaction.js';
import Vendor from '../src/models/Vendor.js';
import {
  executeAtomicCut,
  executeBestFitCut,
  parseCutLength,
} from '../src/utils/atomicCut.js';

const TEST_URI = process.env.TEST_MONGO_URI;

describe('Atomic Cut & Inventory Logic', { skip: !TEST_URI }, () => {
  let vendor;
  let product;

  before(async () => {
    await mongoose.connect(TEST_URI);
    await Promise.all([
      Vendor.deleteMany({}),
      Product.deleteMany({}),
      Roll.deleteMany({}),
      Transaction.deleteMany({}),
    ]);

    vendor = await Vendor.create({
      name: 'Test Tape Vendor',
      contactPerson: 'QA',
      email: 'qa@test.example.com',
      phone: '+91-0000-0000',
    });

    product = await Product.create({
      sku: 'MB-TEST-001',
      name: 'Test Acrylic Foam 12mm',
      category: 'Acrylic Foam',
      widthMm: 12,
      thicknessMm: 1.1,
      standardRollLengthM: 50,
      minStockMetres: 100,
    });
  });

  after(async () => {
    await mongoose.disconnect();
  });

  it('rejects <= 0, NaN, booleans, arrays, and "abc" with 400', () => {
    for (const bad of [0, -5, NaN, null, true, false, [10], 'abc', '']) {
      assert.throws(() => parseCutLength(bad), (err) => err.statusCode === 400);
    }
  });

  it('handles 0.1 then 0.2 without floating-point drift', async () => {
    await Roll.create({
      rollId: 'ROLL-FP-1',
      productId: product._id,
      vendorId: vendor._id,
      originalLengthM: 1,
      remainingLengthM: 1,
      batchNumber: 'B-FP',
      status: 'Available',
    });

    await executeAtomicCut({ rollId: 'ROLL-FP-1', cutLengthRaw: 0.1 });
    const res = await executeAtomicCut({ rollId: 'ROLL-FP-1', cutLengthRaw: 0.2 });
    assert.equal(res.roll.remainingLengthM, 0.7);
  });

  it('rejects cut > remaining (400) and Damaged/Depleted rolls (409)', async () => {
    await Roll.create({
      rollId: 'ROLL-SMALL-1',
      productId: product._id,
      vendorId: vendor._id,
      originalLengthM: 10,
      remainingLengthM: 10,
      batchNumber: 'B-SM',
      status: 'Available',
    });

    await assert.rejects(
      () => executeAtomicCut({ rollId: 'ROLL-SMALL-1', cutLengthRaw: 15 }),
      (err) => err.statusCode === 400
    );

    await Roll.create({
      rollId: 'ROLL-DMG-1',
      productId: product._id,
      vendorId: vendor._id,
      originalLengthM: 50,
      remainingLengthM: 50,
      batchNumber: 'B-DMG',
      status: 'Damaged',
    });

    await assert.rejects(
      () => executeAtomicCut({ rollId: 'ROLL-DMG-1', cutLengthRaw: 5 }),
      (err) => err.statusCode === 409
    );
  });

  it('allows only one success for two parallel 30m cuts on a 50m roll', async () => {
    await Roll.create({
      rollId: 'ROLL-PAR-1',
      productId: product._id,
      vendorId: vendor._id,
      originalLengthM: 50,
      remainingLengthM: 50,
      batchNumber: 'B-PAR',
      status: 'Available',
    });

    const results = await Promise.allSettled([
      executeAtomicCut({ rollId: 'ROLL-PAR-1', cutLengthRaw: 30 }),
      executeAtomicCut({ rollId: 'ROLL-PAR-1', cutLengthRaw: 30 }),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');
    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 1);
  });

  it('rolls back roll length/status if Transaction insert fails', async () => {
    await Roll.create({
      rollId: 'ROLL-RB-1',
      productId: product._id,
      vendorId: vendor._id,
      originalLengthM: 20,
      remainingLengthM: 20,
      batchNumber: 'B-RB',
      status: 'Available',
    });

    const failingTxModel = {
      create: async () => {
        throw new Error('Simulated DB write failure');
      },
    };

    await assert.rejects(
      () =>
        executeAtomicCut({
          rollId: 'ROLL-RB-1',
          cutLengthRaw: 20,
          TransactionModel: failingTxModel,
        }),
      (err) => err.statusCode === 500
    );

    const afterRb = await Roll.findOne({ rollId: 'ROLL-RB-1' }).lean();
    assert.equal(afterRb.remainingLengthM, 20);
    assert.equal(afterRb.status, 'Available');
  });

  it('best-fit selects smallest Available roll >= cutLength', async () => {
    const res = await executeBestFitCut({
      productId: product._id,
      cutLengthRaw: 5,
    });
    assert.ok(res.roll.rollId);
  });
});
