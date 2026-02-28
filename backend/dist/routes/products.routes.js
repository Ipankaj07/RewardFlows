"use strict";
/**
 * Products Routes
 * /api/products/*
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const controllers_1 = require("../controllers");
const middleware_1 = require("../middleware");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
// All routes require authentication
router.use(middleware_1.authenticate);
// List products (all authenticated users)
router.get('/', (0, middleware_1.validateQuery)(validators_1.listProductsQuerySchema), (0, middleware_1.asyncHandler)(controllers_1.productsController.listProducts));
router.get('/:id', (0, middleware_1.asyncHandler)(controllers_1.productsController.getProductById));
// Create/Update/Delete (consultant or admin)
router.post('/', middleware_1.requireConsultantOrAdmin, (0, middleware_1.validateBody)(validators_1.createProductSchema), (0, middleware_1.asyncHandler)(controllers_1.productsController.createProduct));
router.put('/:id', middleware_1.requireAdmin, (0, middleware_1.asyncHandler)(controllers_1.productsController.updateProduct));
router.delete('/:id', middleware_1.requireAdmin, (0, middleware_1.asyncHandler)(controllers_1.productsController.deleteProduct));
// Import products (admin only)
router.post('/import', middleware_1.requireAdmin, upload.single('file'), (0, middleware_1.asyncHandler)(controllers_1.productsController.importProducts));
exports.default = router;
//# sourceMappingURL=products.routes.js.map