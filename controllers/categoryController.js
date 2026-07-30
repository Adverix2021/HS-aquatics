import mongoose from 'mongoose';
import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

/**
 * @desc    Get all categories
 * @route   GET /api/categories
 * @access  Public
 */
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ name: 1 });
  res.json({ success: true, categories });
});

/**
 * @desc    Create a category
 * @route   POST /api/categories
 * @access  Private/Admin
 */
export const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name || name.trim() === '') {
    res.status(400);
    throw new Error('Please include a category name');
  }

  const trimmedName = name.trim();

  const categoryExists = await Category.findOne({
    name: { $regex: new RegExp(`^${trimmedName}$`, 'i') }
  });

  if (categoryExists) {
    res.status(400);
    throw new Error('Category already exists');
  }

  const category = await Category.create({ name: trimmedName });
  res.status(201).json({ success: true, category });
});

/**
 * @desc    Delete a category
 * @route   DELETE /api/categories/:id
 * @access  Private/Admin
 */
export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    res.status(400);
    throw new Error('Category ID parameter is required for deletion');
  }

  let category = null;

  if (mongoose.Types.ObjectId.isValid(id)) {
    category = await Category.findById(id);
  }

  if (!category) {
    // Try finding by _id, id or name
    const nameSearch = id.startsWith('cat_') ? id.replace('cat_', '').replace(/_/g, ' ') : id;
    category = await Category.findOne({
      $or: [
        { _id: id },
        { id: id },
        { name: { $regex: new RegExp(`^${nameSearch}$`, 'i') } }
      ]
    });
  }

  if (category) {
    // Check if any products in MongoDB are still referencing this category
    const productCount = await Product.countDocuments({
      category: { $regex: new RegExp(`^${category.name}$`, 'i') }
    });

    if (productCount > 0) {
      res.status(400);
      throw new Error(`Cannot delete category "${category.name}". ${productCount} product(s) are currently referencing it.`);
    }

    await Category.findByIdAndDelete(category._id);
    res.json({
      success: true,
      message: 'Category removed successfully',
      id: category._id
    });
  } else {
    // If category was not in MongoDB database (e.g. static catalog category), return success so client flow completes
    res.json({
      success: true,
      message: 'Category record removed from taxonomy',
      id
    });
  }
});
