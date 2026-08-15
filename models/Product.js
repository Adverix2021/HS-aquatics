import mongoose from 'mongoose';

// Variant Schema for size, color, attributes, custom price offset, and stock
const variantSchema = new mongoose.Schema(
  {
    attributes: { type: Map, of: String },
    priceOffset: { type: Number, default: 0 },
    stockQuantity: { type: Number, default: 0 },
    sku: { type: String, trim: true },
    image: { type: String, default: '' }
  },
  { _id: false }
);

// SEO Data Schema
const seoDataSchema = new mongoose.Schema(
  {
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    urlHandle: { type: String, trim: true }
  },
  { _id: false }
);

// Wix-Style Advanced Product Schema
const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a product title'],
      trim: true
    },
    name: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please add a product description']
    },
    careGuide: {
      type: String,
      default: ''
    },
    shippingPolicy: {
      type: String,
      default: ''
    },
    price: {
      type: Number,
      required: [true, 'Please add a price in INR'],
      min: [0, 'Price cannot be less than 0']
    },
    offerPrice: {
      type: Number,
      default: null
    },
    category: {
      type: String,
      required: [true, 'Please specify a category']
    },
    categories: {
      type: [String],
      default: []
    },
    size: {
      type: String
    },
    inStock: {
      type: Boolean,
      default: true
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Please add a stock quantity'],
      min: [0, 'Stock quantity cannot be less than 0'],
      default: 10
    },
    imageUrl: {
      type: String,
      default: ''
    },
    images: {
      type: [String],
      default: []
    },
    liveArrivalGuarantee: {
      type: Boolean,
      default: false
    },
    sizes: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    hasBulkDiscount: {
      type: Boolean,
      default: false
    },
    discountAmount: {
      type: Number,
      min: [0, 'Discount amount cannot be less than 0'],
      default: null
    },
    bulkDiscountAmount: {
      type: Number,
      min: [0, 'Bulk discount amount cannot be less than 0'],
      default: null
    },
    bulkQuantity: {
      type: Number,
      min: [1, 'Bulk quantity must be at least 1'],
      default: 12
    },
    // Wix-style additions
    sku: {
      type: String,
      trim: true,
      uppercase: true
    },
    weight: {
      type: Number,
      default: 0 // grams or kg
    },
    ribbons: {
      type: [String], // e.g., 'New Arrival', 'Best Seller', 'Limited Stock'
      default: []
    },
    seoData: {
      type: seoDataSchema,
      default: () => ({})
    },
    variants: {
      type: [variantSchema],
      default: []
    },
    lowStockThreshold: {
      type: Number,
      default: 5
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Index for fast category lookups
productSchema.index({ category: 1 });

// Pre-save hook: Sync title & name, derive inStock, ensure category array and SKU fallback
productSchema.pre('save', function () {
  if (!this.name && this.title) {
    this.name = this.title;
  } else if (!this.title && this.name) {
    this.title = this.name;
  }

  this.inStock = typeof this.stockQuantity === 'number' ? this.stockQuantity > 0 : true;

  if (Array.isArray(this.categories) && this.categories.length > 0) {
    if (!this.category) {
      this.category = this.categories[0];
    }
  } else if (this.category) {
    this.categories = [this.category];
  }

  if (Array.isArray(this.images) && this.images.length > 0) {
    if (!this.imageUrl) {
      this.imageUrl = this.images[0];
    }
  } else if (this.imageUrl) {
    this.images = [this.imageUrl];
  }

  // Remove careGuide for Merchandise products
  const isMerchandise = (this.category && this.category.toLowerCase() === 'merchandise') ||
    (Array.isArray(this.categories) && this.categories.some(c => c && c.toLowerCase() === 'merchandise'));
  if (isMerchandise) {
    this.careGuide = '';
  }

  if (!this.sku && (this.title || this.name)) {
    const raw = (this.title || this.name || 'AQU').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const base = raw.slice(0, 3) || 'AQU';
    this.sku = `${base}-${Date.now().toString().slice(-6)}`;
  }
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;
