import mongoose from 'mongoose';
import { ROLL_STATUSES } from '../constants/inventory.js';

const rollSchema = new mongoose.Schema(
  {
    rollId: {
      type: String,
      required: [true, 'rollId is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'productId is required'],
      index: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'vendorId is required'],
      index: true,
    },
    originalLengthM: {
      type: Number,
      required: [true, 'originalLengthM is required'],
      min: [0.01, 'originalLengthM must be greater than 0'],
    },
    remainingLengthM: {
      type: Number,
      required: [true, 'remainingLengthM is required'],
      min: [0, 'remainingLengthM cannot be negative'],
      validate: {
        validator: function validateRemaining(value) {
          return value <= this.originalLengthM;
        },
        message: 'remainingLengthM cannot exceed originalLengthM',
      },
    },
    status: {
      type: String,
      enum: ROLL_STATUSES,
      default: 'Available',
      index: true,
    },
    batchNumber: {
      type: String,
      required: [true, 'batchNumber is required'],
      trim: true,
      uppercase: true,
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Roll = mongoose.model('Roll', rollSchema);

export default Roll;
