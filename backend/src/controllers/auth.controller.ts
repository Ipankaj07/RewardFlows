/**
 * Auth Controller
 * Handles authentication endpoints
 */

import { Response } from 'express';
import { connectDB } from '../config/database';
import Organization from '../models/Organization';
import User from '../models/User';
import { AuthenticatedRequest } from '../types';
import { errorResponse, slugify, successResponse } from '../utils';
import {
  clearAuthCookie,
  comparePassword,
  generateAuthCookie,
  generateToken,
  hashPassword,
} from '../utils/auth';
import { LoginInput, RegisterInput } from '../validators';

/**
 * POST /api/auth/login
 */
export async function login(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const { mobile, email, password } = req.body as LoginInput;

  // Find user by mobile or email
  let user;
  if (mobile) {
    user = await User.findOne({ mobile }).select('+password').lean();
  } else if (email) {
    user = await User.findOne({ email }).select('+password').lean();
  }

  if (!user) {
    return errorResponse(res, 'Invalid credentials', 401);
  }

  if (!user.isActive) {
    return errorResponse(res, 'Account is inactive', 403);
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    return errorResponse(res, 'Invalid credentials', 401);
  }

  // Update last login
  await User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });

  // Get organization
  const organization = await Organization.findById(user.orgId).lean();

  if (!organization) {
    return errorResponse(res, 'Organization not found', 404);
  }

  if (!organization.isActive) {
    return errorResponse(res, 'Organization is inactive', 403);
  }

  // Generate token
  const token = generateToken({
    userId: user._id.toString(),
    orgId: user.orgId.toString(),
    role: user.role,
    email: user.email || '',
  });

  // Set cookie
  res.setHeader('Set-Cookie', generateAuthCookie(token));

  return successResponse(
    res,
    {
      token,
      user: {
        _id: user._id,
        mobile: user.mobile,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        orgId: user.orgId,
        consultantLevel: user.consultantLevel,
      },
      organization: {
        _id: organization._id,
        name: organization.name,
      },
    },
    'Login successful'
  );
}

/**
 * POST /api/auth/register
 */
export async function register(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const { organizationName, mobile, email, password, firstName, lastName } =
    req.body as RegisterInput;

  // Check for existing user by mobile
  const existingUser = await User.findOne({ mobile });
  if (existingUser) {
    return errorResponse(res, 'Mobile number already registered', 409);
  }

  // Create organization with auto-generated domain
  const domain = slugify(organizationName);
  const organization = await Organization.create({
    name: organizationName,
    domain,
    isActive: true,
  });

  // Create admin user
  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    orgId: organization._id,
    mobile,
    email: email || undefined,
    password: hashedPassword,
    firstName,
    lastName,
    role: 'ADMIN',
    isActive: true,
  });

  // Generate token
  const token = generateToken({
    userId: user._id.toString(),
    orgId: organization._id.toString(),
    role: user.role,
    email: user.email || '',
  });

  // Set cookie
  res.setHeader('Set-Cookie', generateAuthCookie(token));

  return successResponse(
    res,
    {
      token,
      user: {
        _id: user._id,
        mobile: user.mobile,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        orgId: user.orgId,
      },
      organization: {
        _id: organization._id,
        name: organization.name,
      },
    },
    'Registration successful',
    201
  );
}

/**
 * POST /api/auth/logout
 */
export async function logout(_req: AuthenticatedRequest, res: Response) {
  res.setHeader('Set-Cookie', clearAuthCookie());
  return successResponse(res, null, 'Logged out successfully');
}

/**
 * GET /api/auth/me
 */
export async function getCurrentUser(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const user = await User.findById(req.user!.userId)
    .select('-password')
    .lean();

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  const organization = await Organization.findById(user.orgId).lean();

  return successResponse(res, {
    user,
    organization: organization
      ? { _id: organization._id, name: organization.name }
      : null,
  });
}
