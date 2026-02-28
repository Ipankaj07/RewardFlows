/**
 * Products Controller
 * Handles product catalog endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * POST /api/products
 * Create new product
 */
export declare function createProduct(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/products
 * List products
 */
export declare function listProducts(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/products/:id
 * Get product by ID
 */
export declare function getProductById(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * PUT /api/products/:id
 * Update product
 */
export declare function updateProduct(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * DELETE /api/products/:id
 * Deactivate product (soft delete)
 */
export declare function deleteProduct(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * POST /api/products/import
 * Import products from CSV
 */
export declare function importProducts(req: AuthenticatedRequest, res: Response): Promise<unknown>;
//# sourceMappingURL=products.controller.d.ts.map