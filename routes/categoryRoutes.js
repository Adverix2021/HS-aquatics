import express from 'express';
import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { protectRoute } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ name: 1 });
  res.json({ success: true, categories });
}));

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
router.post('/', protectRoute, adminOnly, asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name || name.trim() === '') {
    res.status(400);
    throw new Error('Please include a category name');
  }

  const trimmedName = name.trim();

  const categoryExists = await Category.findOne({ name: { $regex: new RegExp(`^${trimmedName}$`, 'i') } });
  if (categoryExists) {
    res.status(400);
    throw new Error('Category already exists');
  }

  const category = await Category.create({ name: trimmedName });
  res.status(201).json({ success: true, category });
}));

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
router.delete('/:id', protectRoute, adminOnly, asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  // Check if any products reference this category name
  const productCount = await Product.countDocuments({ category: category.name });
  if (productCount > 0) {
    res.status(400);
    throw new Error(`Cannot delete category. ${productCount} product(s) are currently referencing it.`);
  }

  await Category.deleteOne({ _id: req.params.id });
  res.json({ success: true, message: 'Category removed' });
}));

export default router;
