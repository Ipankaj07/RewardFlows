/**
 * Products Controller
 * Handles product catalog endpoints
 */

import { Response } from 'express';
import Papa from 'papaparse';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import Product from '../models/Product';
import { AuthenticatedRequest } from '../types';
import { errorResponse, successResponse } from '../utils';
import { CreateProductInput } from '../validators';

/**
 * POST /api/products
 * Create new product
 */
export async function createProduct(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const body = req.body as CreateProductInput;

  // Check if SKU exists
  const existingProduct = await Product.findOne({
    ...tenantFilter,
    sku: body.sku,
  });

  if (existingProduct) {
    return errorResponse(res, 'Product with this SKU already exists', 409);
  }

  const product = await Product.create({
    orgId: tenantFilter.orgId,
    name: body.name,
    sku: body.sku,
    price: body.price,
    commissionPercentage: body.commissionPercentage,
    loyaltyPointsOverride: body.loyaltyPointsOverride,
    category: body.category,
    description: body.description,
    isActive: true,
  });

  return successResponse(res, { product }, 'Product created successfully', 201);
}

/**
 * GET /api/products
 * List products
 */
export async function listProducts(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { category, search, isActive, page = 1, limit = 100 } = req.query as any;

  const query: any = { ...tenantFilter };

  if (category) query.category = category;
  if (isActive !== undefined) query.isActive = isActive;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const products = await Product.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await Product.countDocuments(query);

  return successResponse(res, {
    products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
}

/**
 * GET /api/products/:id
 * Get product by ID
 */
export async function getProductById(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { id } = req.params;

  const product = await Product.findOne({ ...tenantFilter, _id: id }).lean();

  if (!product) {
    return errorResponse(res, 'Product not found', 404);
  }

  return successResponse(res, { product });
}

/**
 * PUT /api/products/:id
 * Update product
 */
export async function updateProduct(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { id } = req.params;
  const updates = req.body;

  // Don't allow changing orgId
  delete updates.orgId;

  const product = await Product.findOneAndUpdate(
    { ...tenantFilter, _id: id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!product) {
    return errorResponse(res, 'Product not found', 404);
  }

  return successResponse(res, { product }, 'Product updated successfully');
}

/**
 * DELETE /api/products/:id
 * Deactivate product (soft delete)
 */
export async function deleteProduct(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { id } = req.params;

  const product = await Product.findOneAndUpdate(
    { ...tenantFilter, _id: id },
    { $set: { isActive: false } },
    { new: true }
  );

  if (!product) {
    return errorResponse(res, 'Product not found', 404);
  }

  return successResponse(res, { product }, 'Product deactivated successfully');
}

/**
 * POST /api/products/import
 * Import products from CSV
 */
export async function importProducts(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);

  if (!req.file) {
    return errorResponse(res, 'No file uploaded', 400);
  }

  const csvContent = req.file.buffer.toString('utf-8');

  return new Promise((resolve) => {
    Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const products = results.data.map((row: any) => ({
            orgId: tenantFilter.orgId,
            name: row.name,
            sku: row.sku,
            price: parseFloat(row.price),
            commissionPercentage: row.commissionPercentage
              ? parseFloat(row.commissionPercentage)
              : undefined,
            loyaltyPointsOverride: row.loyaltyPointsOverride
              ? parseInt(row.loyaltyPointsOverride)
              : undefined,
            category: row.category,
            description: row.description,
            isActive: true,
          }));

          const imported = await Product.insertMany(products, { ordered: false });

          resolve(
            successResponse(
              res,
              { imported: imported.length, products: imported },
              'Products imported successfully',
              201
            )
          );
        } catch (error: any) {
          resolve(errorResponse(res, error.message || 'Import failed', 500));
        }
      },
      error: (error: any) => {
        resolve(errorResponse(res, `CSV parsing error: ${error.message}`, 400));
      },
    });
  });
}
