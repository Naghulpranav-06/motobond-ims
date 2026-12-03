import Enquiry from '../models/Enquiry.js';
import { createHttpError } from '../utils/httpError.js';

export async function listEnquiries(_req, res, next) {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    res.json({ enquiries });
  } catch (error) {
    next(error);
  }
}

export async function createEnquiry(req, res, next) {
  try {
    const {
      name,
      company,
      email,
      phone,
      applicationCategory,
      message,
      items,
    } = req.body;

    if (
      !name ||
      !company ||
      !email ||
      !phone ||
      !applicationCategory ||
      !message
    ) {
      throw createHttpError(
        400,
        'name, company, email, phone, applicationCategory, and message are required.'
      );
    }

    let normalizedItems = [];
    if (items !== undefined) {
      if (!Array.isArray(items)) {
        throw createHttpError(400, 'items must be an array.');
      }
      if (items.length > 20) {
        throw createHttpError(
          400,
          'A single enquiry can include at most 20 SKUs.'
        );
      }
      normalizedItems = items
        .filter((item) => item && String(item.sku || '').trim())
        .map((item) => ({
          ...(item.productId ? { productId: item.productId } : {}),
          sku: String(item.sku).trim().toUpperCase(),
          name: String(item.name || '').trim(),
          category: String(item.category || '').trim(),
        }));
    }

    const enquiry = await Enquiry.create({
      name,
      company,
      email,
      phone,
      applicationCategory,
      message,
      items: normalizedItems,
    });

    res.status(201).json(enquiry);
  } catch (error) {
    next(error);
  }
}
