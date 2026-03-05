/**
 * Authentication Utilities
 * JWT token generation, verification, and password hashing
 */

import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config';
import { JWTPayload } from '../types';

// ─── Password Hashing ────────────────────────────────────────────────────────

const SALT_ROUNDS = 10;

/**
 * Hash a plain text password
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare plain text password with hash
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ─── JWT Token Management ────────────────────────────────────────────────────

/**
 * Generate JWT token
 */
export function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  const options: SignOptions = {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  };

  return jwt.sign(payload, config.jwtSecret, options);
}

/**
 * Verify and decode JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, config.jwtSecret) as JWTPayload;
  } catch {
    return null;
  }
}

/**
 * Extract token from Authorization header or cookies
 */
export function extractToken(
  authHeader: string,
  cookieHeader: string
): string | null {
  // Check Authorization header (Bearer token)
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  // Check cookies
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=');
      acc[key] = value;
      return acc;
    }, {} as Record<string, string>);

    if (cookies.rewardflow_token) {
      return cookies.rewardflow_token;
    }
  }

  return null;
}

// ─── Cookie Management ───────────────────────────────────────────────────────

/**
 * Generate HTTP cookie string for authentication
 */
export function generateAuthCookie(token: string): string {
  const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds

  if (config.env === 'production') {
    // SameSite=None + Secure required for cross-origin cookies (different Vercel domains)
    return `rewardflow_token=${token}; Path=/; HttpOnly; Max-Age=${maxAge}; SameSite=None; Secure`;
  }

  return `rewardflow_token=${token}; Path=/; HttpOnly; Max-Age=${maxAge}; SameSite=Lax`;
}

/**
 * Generate cookie string to clear authentication
 */
export function clearAuthCookie(): string {
  if (config.env === 'production') {
    return 'rewardflow_token=; Path=/; HttpOnly; Max-Age=0; SameSite=None; Secure';
  }
  return 'rewardflow_token=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax';
}
