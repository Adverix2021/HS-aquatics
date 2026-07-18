import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { protectRoute } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Routes for listing/creating products
router
  .route('/')
  .get(getProducts)
  .post(protectRoute, adminOnly, createProduct);

// Routes for individual product actions
router
  .route('/:id')
  .get(getProductById)
  .put(protectRoute, adminOnly, updateProduct)
  .delete(protectRoute, adminOnly, deleteProduct);

export default router;
