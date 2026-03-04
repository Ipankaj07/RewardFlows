/**
 * Users Controller
 * Handles user management endpoints
 */

import { Response } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import CommissionTransaction from '../models/CommissionTransaction';
import LoyaltyTransaction from '../models/LoyaltyTransaction';
import User from '../models/User';
import { AuthenticatedRequest } from '../types';
import { errorResponse, successResponse } from '../utils';
import { hashPassword } from '../utils/auth';
import { CreateUserInput } from '../validators';

/**
 * POST /api/users
 * Create new user (Admin only)
 */
export async function createUser(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const body = req.body as CreateUserInput;

  // Check if user exists in organization by mobile
  const existingUserByMobile = await User.findOne({
    ...tenantFilter,
    mobile: body.mobile,
  });

  if (existingUserByMobile) {
    return errorResponse(res, 'Mobile number already exists in organization', 409);
  }

  // Check if user exists in organization by email (if provided)
  if (body.email) {
    const existingUserByEmail = await User.findOne({
      ...tenantFilter,
      email: body.email,
    });

    if (existingUserByEmail) {
      return errorResponse(res, 'Email already exists in organization', 409);
    }
  }

  // Create user
  const hashedPassword = await hashPassword(body.password);

  const user = await User.create({
    orgId: tenantFilter.orgId,
    mobile: body.mobile,
    email: body.email,
    password: hashedPassword,
    firstName: body.firstName,
    lastName: body.lastName,
    role: body.role,
    consultantLevel: body.consultantLevel,
    referredBy: body.referredBy,
    isActive: true,
  });

  // Remove password from response
  const userResponse = user.toObject();
  delete (userResponse as any).password;

  return successResponse(res, { user: userResponse }, 'User created successfully', 201);
}

/**
 * GET /api/users
 * List users in organization (Admin only)
 */
export async function listUsers(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { role, search, page = 1, limit = 50 } = req.query as any;

  // Build query
  const query: any = { ...tenantFilter };

  if (role) {
    query.role = role;
  }

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  // Execute query with pagination
  const skip = (Number(page) - 1) * Number(limit);
  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await User.countDocuments(query);

  // Aggregate commission balances and loyalty points per user
  if (users.length > 0) {
    const orgObjectId = new mongoose.Types.ObjectId(tenantFilter.orgId as string);
    const userIds = users.map((u: any) => u._id);

    const [commissions, loyalties] = await Promise.all([
      CommissionTransaction.aggregate([
        { $match: { orgId: orgObjectId, consultantId: { $in: userIds } } },
        { $group: { _id: '$consultantId', balance: { $sum: '$amount' } } },
      ]),
      LoyaltyTransaction.aggregate([
        { $match: { orgId: orgObjectId, customerId: { $in: userIds } } },
        { $group: { _id: '$customerId', points: { $sum: '$points' } } },
      ]),
    ]);

    const commissionMap: Record<string, number> = {};
    for (const c of commissions) {
      commissionMap[c._id.toString()] = Math.max(0, c.balance);
    }

    const loyaltyMap: Record<string, number> = {};
    for (const l of loyalties) {
      loyaltyMap[l._id.toString()] = Math.max(0, l.points);
    }

    const enrichedUsers = users.map((u: any) => ({
      ...u,
      commissionBalance: commissionMap[u._id.toString()] ?? 0,
      loyaltyPoints: loyaltyMap[u._id.toString()] ?? 0,
    }));

    return successResponse(res, {
      users: enrichedUsers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  }

  return successResponse(res, {
    users,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
}

/**
 * GET /api/users/:id
 * Get user by ID
 */
export async function getUserById(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { id } = req.params;

  const user = await User.findOne({ ...tenantFilter, _id: id })
    .select('-password')
    .lean();

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  return successResponse(res, { user });
}

/**
 * PUT /api/users/:id
 * Update user
 */
export async function updateUser(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { id } = req.params;
  const updates = req.body;

  // Don't allow password update through this endpoint
  delete updates.password;
  delete updates.orgId;

  const user = await User.findOneAndUpdate(
    { ...tenantFilter, _id: id },
    { $set: updates },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  return successResponse(res, { user }, 'User updated successfully');
}

/**
 * DELETE /api/users/:id
 * Deactivate user (soft delete)
 */
export async function deleteUser(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { id } = req.params;

  // Don't allow deleting yourself
  if (id === req.user!.userId) {
    return errorResponse(res, 'Cannot deactivate your own account', 400);
  }

  const user = await User.findOneAndUpdate(
    { ...tenantFilter, _id: id },
    { $set: { isActive: false } },
    { new: true }
  ).select('-password');

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  return successResponse(res, { user }, 'User deactivated successfully');
}
