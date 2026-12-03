import mongoose from 'mongoose';
import { TAPE_CATEGORIES } from '../constants/inventory.js';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: TAPE_CATEGORIES,
    },
    widthMm: {
      type: Number,
      required: [true, 'Width (mm) is required'],
      min: [1, 'Width must be at least 1 mm'],
    },
    thicknessMm: {
      type: Number,
      required: [true, 'Thickness (mm) is required'],
      min: [0.01, 'Thickness must be greater than 0'],
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    standardRollLengthM: {
      type: Number,
      required: [true, 'Standard roll length (m) is required'],
      min: [0.1, 'Standard roll length must be positive'],
    },
    purchasePrice: {
      type: Number,
      required: [true, 'Purchase price is required'],
      min: [0, 'Purchase price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    minStockMetres: {
      type: Number,
      required: [true, 'Minimum stock metres is required'],
      min: [0, 'Minimum stock metres cannot be negative'],
    },
    adhesiveChemistry: {
      type: String,
      trim: true,
      default: '',
    },
    linerColour: {
      type: String,
      trim: true,
      default: '',
    },
    temperatureRating: {
      type: String,
      trim: true,
      default: '',
    },
    oemGrade: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;
