/**
 * Authentication Utilities
 * JWT token generation, verification, and password hashing
 */
import { JWTPayload } from '../types';
/**
 * Hash a plain text password
 */
export declare function hashPassword(password: string): Promise<string>;
/**
 * Compare plain text password with hash
 */
export declare function comparePassword(password: string, hash: string): Promise<boolean>;
/**
 * Generate JWT token
 */
export declare function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string;
/**
 * Verify and decode JWT token
 */
export declare function verifyToken(token: string): JWTPayload | null;
/**
 * Extract token from Authorization header or cookies
 */
export declare function extractToken(authHeader: string, cookieHeader: string): string | null;
/**
 * Generate HTTP cookie string for authentication
 */
export declare function generateAuthCookie(token: string): string;
/**
 * Generate cookie string to clear authentication
 */
export declare function clearAuthCookie(): string;
//# sourceMappingURL=auth.d.ts.map