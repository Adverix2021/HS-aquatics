import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { protectRoute } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Routes for listing and creating categories
router
  .route('/')
  .get(getCategories)
  .post(protectRoute, adminOnly, createCategory);

// Route for updating or deleting a category by ID
router
  .route('/:id')
  .put(protectRoute, adminOnly, updateCategory)
  .delete(protectRoute, adminOnly, deleteCategory);

export default router;
