/**
 * Purchases Controller
 * Handles purchase transaction endpoints
 */

import { Response } from 'express';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import Purchase from '../models/Purchase';
import { createPurchase } from '../services/purchase.service';
import { AuthenticatedRequest } from '../types';
import { errorResponse, successResponse } from '../utils';
import { CreatePurchaseInput } from '../validators';

/**
 * POST /api/purchases
 * Create new purchase
 */
export async function create(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const body = req.body as CreatePurchaseInput;

  // Check idempotency
  const existingPurchase = await Purchase.findOne({
    ...tenantFilter,
    idempotencyKey: body.idempotencyKey,
  });

  if (existingPurchase) {
    return successResponse(
      res,
      { purchase: existingPurchase },
      'Purchase already exists (idempotent)',
      200
    );
  }

  const purchase = await createPurchase(
    tenantFilter.orgId,
    body.customerId,
    body.consultantId,
    body.items,
    body.idempotencyKey
  );

  return successResponse(res, { purchase }, 'Purchase created successfully', 201);
}

/**
 * GET /api/purchases
 * List purchases
 */
export async function list(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const {
    customerId,
    consultantId,
    status,
    startDate,
    endDate,
    page = 1,
    limit = 50,
  } = req.query as any;

  const query: any = { ...tenantFilter };

  if (customerId) query.customerId = customerId;
  if (consultantId) query.consultantId = consultantId;
  if (status) query.status = status;

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const purchases = await Purchase.find(query)
    .populate('customerId', 'firstName lastName mobile email')
    .populate('consultantId', 'firstName lastName mobile email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await Purchase.countDocuments(query);

  return successResponse(res, {
    purchases,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
}

/**
 * GET /api/purchases/:id
 * Get purchase by ID
 */
export async function getById(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { id } = req.params;

  const purchase = await Purchase.findOne({ ...tenantFilter, _id: id })
    .populate('customerId', 'firstName lastName mobile email')
    .populate('consultantId', 'firstName lastName mobile email')
    .lean();

  if (!purchase) {
    return errorResponse(res, 'Purchase not found', 404);
  }

  return successResponse(res, { purchase });
}
