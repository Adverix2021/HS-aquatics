import mongoose from 'mongoose';

// Product Schema
const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a product title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please add a product description']
    },
    careGuide: {
      type: String
    },
    shippingPolicy: {
      type: String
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
      min: [0, 'Stock quantity cannot be less than 0']
    },
    imageUrl: {
      type: String,
      default: ''
    },
    liveArrivalGuarantee: {
      type: Boolean,
      default: true // Default to true since equipment is the only exception
    }
  },
  {
    timestamps: true
  }
);

// Index category for fast catalog querying
productSchema.index({ category: 1 });

// Pre-save hook to automatically derive inStock status from stockQuantity and sync categories
productSchema.pre('save', function () {
  this.inStock = typeof this.stockQuantity === 'number' ? this.stockQuantity > 0 : true;

  if (Array.isArray(this.categories) && this.categories.length > 0) {
    if (!this.category) {
      this.category = this.categories[0];
    }
  } else if (this.category) {
    this.categories = [this.category];
  }
});

const Product = mongoose.model('Product', productSchema);
export default Product;
