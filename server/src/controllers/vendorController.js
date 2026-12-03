import Vendor from '../models/Vendor.js';
import { createHttpError } from '../utils/httpError.js';

export async function listVendors(_req, res, next) {
  try {
    const vendors = await Vendor.find().sort({ name: 1 });
    res.json({ vendors });
  } catch (error) {
    next(error);
  }
}

export async function getVendor(req, res, next) {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      throw createHttpError(404, 'Vendor not found.');
    }
    res.json(vendor);
  } catch (error) {
    next(error);
  }
}

export async function createVendor(req, res, next) {
  try {
    const vendor = await Vendor.create(req.body);
    res.status(201).json(vendor);
  } catch (error) {
    next(error);
  }
}

export async function updateVendor(req, res, next) {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!vendor) {
      throw createHttpError(404, 'Vendor not found.');
    }
    res.json(vendor);
  } catch (error) {
    next(error);
  }
}

export async function deleteVendor(req, res, next) {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) {
      throw createHttpError(404, 'Vendor not found.');
    }
    res.json({ deleted: true, id: vendor._id });
  } catch (error) {
    next(error);
  }
}
