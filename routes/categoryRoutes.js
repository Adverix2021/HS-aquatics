import express from 'express';
import {
  getCategories,
  createCategory,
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

// Route for deleting a category by ID
router
  .route('/:id')
  .delete(protectRoute, adminOnly, deleteCategory);

export default router;
