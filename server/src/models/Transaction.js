import mongoose from 'mongoose';
import { TRANSACTION_TYPES } from '../constants/inventory.js';

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: TRANSACTION_TYPES,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'productId is required'],
      index: true,
    },
    rollId: {
      type: String,
      required: [true, 'rollId is required'],
      trim: true,
      uppercase: true,
      index: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'vendorId is required'],
      index: true,
    },
    lengthDeltaM: {
      type: Number,
      required: [true, 'lengthDeltaM is required'],
    },
    previousLengthM: {
      type: Number,
      required: [true, 'previousLengthM is required'],
      min: [0, 'previousLengthM cannot be negative'],
    },
    newLengthM: {
      type: Number,
      required: [true, 'newLengthM is required'],
      min: [0, 'newLengthM cannot be negative'],
    },
    operatorName: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Floor Operator',
    },
    operatorNote: {
      type: String,
      trim: true,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    versionKey: false,
  }
);

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
