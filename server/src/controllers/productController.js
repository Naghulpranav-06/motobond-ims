import Product from '../models/Product.js';
import Roll from '../models/Roll.js';
import { createHttpError } from '../utils/httpError.js';

export async function listProducts(req, res, next) {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }];
    }

    const [products, stockByProduct] = await Promise.all([
      Product.find(filter).sort({ category: 1, name: 1 }).lean(),
      Roll.aggregate([
        { $match: { status: 'Available', remainingLengthM: { $gt: 0 } } },
        {
          $group: {
            _id: '$productId',
            availableLengthM: { $sum: '$remainingLengthM' },
            availableRollCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const stockMap = new Map(
      stockByProduct.map((row) => [
        String(row._id),
        {
          availableLengthM: Number(row.availableLengthM.toFixed(2)),
          availableRollCount: row.availableRollCount,
        },
      ])
    );

    const enriched = products.map((product) => {
      const stock = stockMap.get(String(product._id)) || {
        availableLengthM: 0,
        availableRollCount: 0,
      };
      return {
        ...product,
        ...stock,
        isLowStock: stock.availableLengthM < product.minStockMetres,
      };
    });

    res.json({ products: enriched });
  } catch (error) {
    next(error);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      throw createHttpError(404, 'Product not found.');
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      throw createHttpError(404, 'Product not found.');
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      throw createHttpError(404, 'Product not found.');
    }
    res.json({ deleted: true, id: product._id });
  } catch (error) {
    next(error);
  }
}
