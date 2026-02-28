"use strict";
/**
 * Products Controller
 * Handles product catalog endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProduct = createProduct;
exports.listProducts = listProducts;
exports.getProductById = getProductById;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
exports.importProducts = importProducts;
const papaparse_1 = __importDefault(require("papaparse"));
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const Product_1 = __importDefault(require("../models/Product"));
const utils_1 = require("../utils");
/**
 * POST /api/products
 * Create new product
 */
async function createProduct(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const body = req.body;
    // Check if SKU exists
    const existingProduct = await Product_1.default.findOne({
        ...tenantFilter,
        sku: body.sku,
    });
    if (existingProduct) {
        return (0, utils_1.errorResponse)(res, 'Product with this SKU already exists', 409);
    }
    const product = await Product_1.default.create({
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
    return (0, utils_1.successResponse)(res, { product }, 'Product created successfully', 201);
}
/**
 * GET /api/products
 * List products
 */
async function listProducts(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { category, search, isActive, page = 1, limit = 100 } = req.query;
    const query = { ...tenantFilter };
    if (category)
        query.category = category;
    if (isActive !== undefined)
        query.isActive = isActive;
    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { sku: { $regex: search, $options: 'i' } },
        ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const products = await Product_1.default.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = await Product_1.default.countDocuments(query);
    return (0, utils_1.successResponse)(res, {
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
async function getProductById(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { id } = req.params;
    const product = await Product_1.default.findOne({ ...tenantFilter, _id: id }).lean();
    if (!product) {
        return (0, utils_1.errorResponse)(res, 'Product not found', 404);
    }
    return (0, utils_1.successResponse)(res, { product });
}
/**
 * PUT /api/products/:id
 * Update product
 */
async function updateProduct(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { id } = req.params;
    const updates = req.body;
    // Don't allow changing orgId
    delete updates.orgId;
    const product = await Product_1.default.findOneAndUpdate({ ...tenantFilter, _id: id }, { $set: updates }, { new: true, runValidators: true });
    if (!product) {
        return (0, utils_1.errorResponse)(res, 'Product not found', 404);
    }
    return (0, utils_1.successResponse)(res, { product }, 'Product updated successfully');
}
/**
 * DELETE /api/products/:id
 * Deactivate product (soft delete)
 */
async function deleteProduct(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { id } = req.params;
    const product = await Product_1.default.findOneAndUpdate({ ...tenantFilter, _id: id }, { $set: { isActive: false } }, { new: true });
    if (!product) {
        return (0, utils_1.errorResponse)(res, 'Product not found', 404);
    }
    return (0, utils_1.successResponse)(res, { product }, 'Product deactivated successfully');
}
/**
 * POST /api/products/import
 * Import products from CSV
 */
async function importProducts(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    if (!req.file) {
        return (0, utils_1.errorResponse)(res, 'No file uploaded', 400);
    }
    const csvContent = req.file.buffer.toString('utf-8');
    return new Promise((resolve) => {
        papaparse_1.default.parse(csvContent, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                try {
                    const products = results.data.map((row) => ({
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
                    const imported = await Product_1.default.insertMany(products, { ordered: false });
                    resolve((0, utils_1.successResponse)(res, { imported: imported.length, products: imported }, 'Products imported successfully', 201));
                }
                catch (error) {
                    resolve((0, utils_1.errorResponse)(res, error.message || 'Import failed', 500));
                }
            },
            error: (error) => {
                resolve((0, utils_1.errorResponse)(res, `CSV parsing error: ${error.message}`, 400));
            },
        });
    });
}
//# sourceMappingURL=products.controller.js.map