import mongoose from 'mongoose';

// Order Item Schema with variant & sku tracking
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    title: {
      type: String,
      required: true
    },
    name: {
      type: String
    },
    sku: {
      type: String
    },
    variant: {
      type: Map,
      of: String
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    },
    lineTotal: {
      type: Number
    }
  },
  { _id: false }
);

// Shipping Address Schema
const shippingAddressSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    label: { type: String },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    stateOrProvince: { type: String },
    pincode: { type: String },
    postalCode: { type: String },
    country: { type: String, default: 'India' },
    phone: { type: String, required: true }
  },
  { _id: false }
);

// Tracking Info Schema
const trackingInfoSchema = new mongoose.Schema(
  {
    carrier: { type: String, trim: true },
    trackingNumber: { type: String, trim: true },
    shipDate: { type: Date },
    estimatedDelivery: { type: Date }
  },
  { _id: false }
);

// Wix-Style Advanced Order Schema
const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [array => array.length > 0, 'Order must contain at least one item']
    },
    subtotal: {
      type: Number,
      default: 0
    },
    taxAmount: {
      type: Number,
      default: 0
    },
    shippingAmount: {
      type: Number,
      default: 0
    },
    discountAmount: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, 'Total amount cannot be negative']
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Refunded', 'PartiallyRefunded', 'Failed'],
      default: 'Pending'
    },
    fulfillmentStatus: {
      type: String,
      enum: ['Unfulfilled', 'Fulfilled', 'PartiallyFulfilled', 'Canceled', 'Cancelled', 'Processing', 'Shipped', 'Delivered'],
      default: 'Unfulfilled'
    },
    shippingStatus: {
      type: String,
      enum: ['Processing', 'Shipped', 'Delivered', 'Unfulfilled', 'Fulfilled', 'Canceled', 'Cancelled'],
      default: 'Processing'
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: true
    },
    trackingInfo: [trackingInfoSchema],
    razorpayOrderId: {
      type: String
    },
    razorpayPaymentId: {
      type: String
    },
    utrNumber: {
      type: String,
      trim: true,
      index: true
    },
    adminNotes: {
      type: String,
      trim: true
    },
    customerNotes: {
      type: String,
      trim: true
    },
    liveArrivalGuaranteeExpiresAt: {
      type: Date
    },
    deliveredAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to calculate subtotal and keep status aliases consistent
orderSchema.pre('save', function () {
  if (this.isModified('items') || this.isNew) {
    if (this.items && this.items.length > 0) {
      this.items.forEach(it => {
        if (!it.name) it.name = it.title;
        if (!it.product && it.productId) it.product = it.productId;
        if (!it.productId && it.product) it.productId = it.product;
        if (!it.lineTotal) it.lineTotal = Number((it.price * it.quantity).toFixed(2));
      });
      const computedSubtotal = this.items.reduce((sum, it) => sum + (it.lineTotal || it.price * it.quantity), 0);
      this.subtotal = Number(computedSubtotal.toFixed(2));
    }
    if (!this.totalAmount) {
      this.totalAmount = Math.max(0, Number((this.subtotal + this.taxAmount + this.shippingAmount - this.discountAmount).toFixed(2)));
    }
  }

  if (this.fulfillmentStatus && !this.shippingStatus) {
    this.shippingStatus = this.fulfillmentStatus;
  } else if (this.shippingStatus && !this.fulfillmentStatus) {
    this.fulfillmentStatus = this.shippingStatus;
  }
});

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export default Order;
