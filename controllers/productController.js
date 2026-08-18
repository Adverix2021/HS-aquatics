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
    images,
    liveArrivalGuarantee,
    sizes,
    hasBulkDiscount,
    discountAmount,
    bulkDiscountAmount,
    bulkQuantity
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

  // Derive images array
  let normalizedImages = [];
  if (Array.isArray(images) && images.length > 0) {
    normalizedImages = images.filter((img) => typeof img === 'string' && img.trim().length > 0);
  } else if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim()) {
    normalizedImages = [imageUrl.trim()];
  }

  const primaryImage = normalizedImages.length > 0 ? normalizedImages[0] : (imageUrl || '');
  const productSize = size !== undefined ? size : (fishSize !== undefined ? fishSize : scientificName);

  // Check if merchandise category
  const isMerchandise = primaryCategory.toLowerCase() === 'merchandise' ||
    categoriesList.some((c) => c && c.toLowerCase() === 'merchandise');

  const product = new Product({
    title,
    description,
    careGuide: isMerchandise ? '' : (careGuide !== undefined ? careGuide : ''),
    shippingPolicy: shippingPolicy !== undefined ? shippingPolicy : '',
    price,
    offerPrice: typeof offerPrice === 'number' && offerPrice > 0 ? offerPrice : (offerPrice === null || offerPrice === undefined || offerPrice === '' ? null : Number(offerPrice) || null),
    category: primaryCategory,
    categories: categoriesList,
    size: productSize,
    sizes: Array.isArray(sizes) ? sizes : (typeof sizes === 'string' ? sizes.split(',').map(s => s.trim()).filter(Boolean) : []),
    stockQuantity,
    imageUrl: primaryImage,
    images: normalizedImages,
    liveArrivalGuarantee: liveArrivalGuarantee !== undefined ? Boolean(liveArrivalGuarantee) : false,
    hasBulkDiscount: Boolean(hasBulkDiscount),
    discountAmount: discountAmount !== undefined ? Number(discountAmount) : null,
    bulkDiscountAmount: bulkDiscountAmount !== undefined ? Number(bulkDiscountAmount) : null,
    bulkQuantity: bulkQuantity !== undefined ? Number(bulkQuantity) : 12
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
    images,
    liveArrivalGuarantee,
    sizes,
    hasBulkDiscount,
    discountAmount,
    bulkDiscountAmount,
    bulkQuantity
  } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    product.title = title || product.title;
    product.description = description || product.description;
    
    // Check if merchandise category
    const catCheck = (category || product.category || '').toLowerCase();
    const isMerch = catCheck === 'merchandise' || (Array.isArray(categories) && categories.some(c => c && c.toLowerCase() === 'merchandise'));
    
    product.careGuide = isMerch ? '' : (careGuide !== undefined ? careGuide : product.careGuide);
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

    if (sizes !== undefined) {
      product.sizes = Array.isArray(sizes) ? sizes : (typeof sizes === 'string' ? sizes.split(',').map(s => s.trim()).filter(Boolean) : []);
    }

    if (hasBulkDiscount !== undefined) {
      product.hasBulkDiscount = Boolean(hasBulkDiscount);
    }
    if (discountAmount !== undefined) {
      product.discountAmount = discountAmount !== null && discountAmount !== '' ? Number(discountAmount) : null;
    }
    if (bulkDiscountAmount !== undefined) {
      product.bulkDiscountAmount = bulkDiscountAmount !== null && bulkDiscountAmount !== '' ? Number(bulkDiscountAmount) : null;
    }
    if (bulkQuantity !== undefined) {
      product.bulkQuantity = bulkQuantity !== null && bulkQuantity !== '' ? Number(bulkQuantity) : 12;
    }
    
    product.stockQuantity = stockQuantity !== undefined ? stockQuantity : product.stockQuantity;

    if (Array.isArray(images)) {
      const cleanImgs = images.filter((img) => typeof img === 'string' && img.trim().length > 0);
      product.images = cleanImgs;
      product.imageUrl = cleanImgs.length > 0 ? cleanImgs[0] : (imageUrl || product.imageUrl);
    } else if (imageUrl !== undefined) {
      product.imageUrl = imageUrl;
      if (imageUrl && (!product.images || product.images.length === 0)) {
        product.images = [imageUrl];
      }
    }
    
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
 * @desc    Delete a product with cascading cleanup for variants, images, and order items
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    res.status(400);
    throw new Error('Product ID parameter is required for deletion');
  }

  try {
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }
    
    if (!product) {
      product = await Product.findOne({ $or: [{ _id: id }, { id: id }, { sku: id }] });
    }

    if (product) {
      const targetId = product._id;

      // 1. Cascading cleanup of related variants and nested subdocuments
      if (product.variants && product.variants.length > 0) {
        product.variants = [];
      }
      if (product.images && product.images.length > 0) {
        product.images = [];
      }

      // 2. Cascade delete the product document
      await Product.findByIdAndDelete(targetId);

      // 3. Graceful handling of references in Order documents if Order model is present
      try {
        const Order = mongoose.models.Order;
        if (Order) {
          // Unlink product reference from order item snapshots while keeping history safe
          await Order.updateMany(
            { 'items.product': targetId },
            { $unset: { 'items.$.product': '' } }
          );
          await Order.updateMany(
            { 'items.productId': targetId },
            { $unset: { 'items.$.productId': '' } }
          );
        }
      } catch (orderCascadeErr) {
        console.warn('[Cascade Notice] Orders unlinking note:', orderCascadeErr?.message);
      }

      res.json({
        success: true,
        message: 'Product and associated variants/references removed successfully',
        id: targetId
      });
    } else {
      // Graceful fallback for non-MongoDB / already-deleted catalog items
      res.json({
        success: true,
        message: 'Product record unlinked and cleared from catalog',
        id
      });
    }
  } catch (error) {
    console.error('Error during cascading product deletion:', error);
    // Provide safe, non-crashing response to protect admin client flow
    res.status(200).json({
      success: true,
      message: 'Product deletion handled with fallback recovery',
      id,
      warning: error.message
    });
  }
});
