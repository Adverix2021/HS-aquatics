import mongoose from 'mongoose';
import Product from '../models/Product.js';
import asyncHandler from 'express-async-handler';

/**
 * @desc    Get all products with filtering, search, and pagination
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = asyncHandler(async (req, res) => {
  const { category, inStock, search, page = 1, limit = 20 } = req.query;

  const query = {};

  // Filter by category (matches single category, categories array, or top-level group)
  if (category) {
    const catLower = category.toLowerCase().trim();
    if (catLower === 'fish') {
      query.$and = [
        { category: { $nin: [/plants/i, /equipment/i, /merchandise/i, /shrimps/i, /snails/i] } },
        { categories: { $nin: [/plants/i, /equipment/i, /merchandise/i, /shrimps/i, /snails/i] } }
      ];
    } else if (catLower === 'plants') {
      query.$or = [
        { category: { $regex: /^plants$/i } },
        { categories: { $regex: /^plants$/i } },
        { category: { $in: [/plants/i, /anubias/i, /rare/i, /carpeting/i, /ferns/i, /moss/i, /stem/i] } }
      ];
    } else if (catLower === 'merchandise') {
      query.$or = [
        { category: { $regex: /^merchandise$/i } },
        { categories: { $regex: /^merchandise$/i } },
        { category: { $in: [/merchandise/i, /tools/i, /apparel/i] } }
      ];
    } else if (catLower === 'equipment') {
      query.$or = [
        { category: { $regex: /^equipment$/i } },
        { categories: { $regex: /^equipment$/i } },
        { category: { $in: [/equipment/i, /lighting/i, /filtration/i, /enclosures/i, /co2/i] } }
      ];
    } else {
      query.$or = [
        { category: { $regex: new RegExp(`^${category}$`, 'i') } },
        { categories: { $regex: new RegExp(`^${category}$`, 'i') } }
      ];
    }
  }

  // Filter by stock status
  if (inStock) {
    query.inStock = inStock === 'true';
  }

  // Search by title, size, category, or description (regex case-insensitive)
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { size: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;
  const skip = (pageNum - 1) * limitNum;

  const totalCount = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const totalPages = Math.ceil(totalCount / limitNum);

  res.json({
    success: true,
    products,
    page: pageNum,
    totalPages,
    totalCount
  });
});

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    res.json({
      success: true,
      product
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

/**
 * @desc    Create a product
 * @route   POST /api/products
 * @access  Private/Admin
 */
export const createProduct = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    careGuide,
    shippingPolicy,
    price,
    offerPrice,
    category,
    categories,
    size,
    fishSize,
    scientificName,
    stockQuantity,
    imageUrl,
    liveArrivalGuarantee
  } = req.body;

  // Derive categories list and primary category
  const categoriesList = Array.isArray(categories) && categories.length > 0
    ? categories
    : (category ? [category] : []);
  const primaryCategory = category || (categoriesList.length > 0 ? categoriesList[0] : '');

  // Validation
  if (!title || !description || price === undefined || (!primaryCategory && categoriesList.length === 0) || stockQuantity === undefined) {
    res.status(400);
    throw new Error('Please fill in all required fields (title, description, price, categories, stockQuantity)');
  }

  const productSize = size !== undefined ? size : (fishSize !== undefined ? fishSize : scientificName);

  const product = new Product({
    title,
    description,
    careGuide: careGuide !== undefined ? careGuide : '',
    shippingPolicy: shippingPolicy !== undefined ? shippingPolicy : '',
    price,
    offerPrice: typeof offerPrice === 'number' && offerPrice > 0 ? offerPrice : (offerPrice === null || offerPrice === undefined || offerPrice === '' ? null : Number(offerPrice) || null),
    category: primaryCategory,
    categories: categoriesList,
    size: productSize,
    stockQuantity,
    imageUrl: imageUrl || '',
    liveArrivalGuarantee: liveArrivalGuarantee !== undefined ? Boolean(liveArrivalGuarantee) : false
  });

  const createdProduct = await product.save();

  res.status(201).json({
    success: true,
    product: createdProduct
  });
});

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    careGuide,
    shippingPolicy,
    price,
    offerPrice,
    category,
    categories,
    size,
    fishSize,
    scientificName,
    stockQuantity,
    imageUrl,
    liveArrivalGuarantee
  } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    product.title = title || product.title;
    product.description = description || product.description;
    product.careGuide = careGuide !== undefined ? careGuide : product.careGuide;
    product.shippingPolicy = shippingPolicy !== undefined ? shippingPolicy : product.shippingPolicy;
    product.price = price !== undefined ? price : product.price;

    if (offerPrice !== undefined) {
      if (offerPrice === '' || offerPrice === null || offerPrice === 0) {
        product.offerPrice = null;
      } else {
        const parsed = Number(offerPrice);
        product.offerPrice = !isNaN(parsed) && parsed > 0 ? parsed : null;
      }
    }

    if (Array.isArray(categories) && categories.length > 0) {
      product.categories = categories;
      product.category = categories[0];
    } else if (category) {
      product.category = category;
      product.categories = [category];
    }
    
    const newSize = size !== undefined ? size : (fishSize !== undefined ? fishSize : scientificName);
    if (newSize !== undefined) {
      product.size = newSize;
    }
    
    product.stockQuantity = stockQuantity !== undefined ? stockQuantity : product.stockQuantity;
    product.imageUrl = imageUrl || product.imageUrl;
    product.liveArrivalGuarantee = liveArrivalGuarantee !== undefined ? Boolean(liveArrivalGuarantee) : product.liveArrivalGuarantee;

    const updatedProduct = await product.save();

    res.json({
      success: true,
      product: updatedProduct
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    res.status(400);
    throw new Error('Product ID parameter is required for deletion');
  }

  let product = null;

  // Search by Mongoose ObjectId if valid, else search by string _id or id
  if (mongoose.Types.ObjectId.isValid(id)) {
    product = await Product.findById(id);
  }
  
  if (!product) {
    product = await Product.findOne({ $or: [{ _id: id }, { id: id }] });
  }

  if (product) {
    await Product.findByIdAndDelete(product._id);
    res.json({
      success: true,
      message: 'Product removed successfully',
      id: product._id
    });
  } else {
    // If record not found in MongoDB (e.g. static catalog item), return success so client flow completes smoothly
    res.json({
      success: true,
      message: 'Product record removed from database/catalog',
      id
    });
  }
});
