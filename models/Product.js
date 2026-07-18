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
    price: {
      type: Number,
      required: [true, 'Please add a price in INR'],
      min: [0, 'Price cannot be less than 0']
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      enum: {
        values: [
          'Tetra', 'Rasbora', 'Cichlid', 'Pleco', 'Shrimp', 'Snail', 'Rainbow', 
          'Equipment', 'Angels', 'Gourami', 'Barbs', 'Dollar', 'Corydoras', 
          'Betta', 'Loach', 'Killifish', 'Ricefish', 'Livebearers', 'Others'
        ],
        message: '{VALUE} is not a valid category'
      }
    },
    scientificName: {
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
      required: [true, 'Please add an image URL']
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

// Pre-save hook to automatically derive inStock status from stockQuantity
productSchema.pre('save', function (next) {
  this.inStock = this.stockQuantity > 0;
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;
