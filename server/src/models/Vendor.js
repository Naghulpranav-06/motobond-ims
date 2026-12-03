import mongoose from 'mongoose';
import { TAPE_CATEGORIES } from '../constants/inventory.js';

const vendorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vendor name is required'],
      trim: true,
    },
    contactPerson: {
      type: String,
      required: [true, 'Contact person is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
    },
    gstOrTaxId: {
      type: String,
      required: [true, 'GST or Tax ID is required'],
      trim: true,
      uppercase: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    suppliedCategories: {
      type: [
        {
          type: String,
          enum: TAPE_CATEGORIES,
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Vendor = mongoose.model('Vendor', vendorSchema);

export default Vendor;
