import crypto from 'crypto';
import Razorpay from 'razorpay';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import asyncHandler from 'express-async-handler';

/**
 * Lazy initialization of the Razorpay SDK Client.
 * Prevents startup crashes when API keys are not configured yet.
 */
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials (RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET) are missing in environment configurations.');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
};

/**
 * @desc    Create a preliminary Order and Razorpay Order
 * @route   POST /api/checkout/create-order
 * @access  Private
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('Please include at least one item in your order');
  }

  if (!shippingAddress) {
    res.status(400);
    throw new Error('Please provide a shipping address');
  }

  let totalAmount = 0;
  const snapshotItems = [];

  // Validate items, check live stock, and snapshot pricing from Database
  for (const item of items) {
    const { productId, quantity } = item;

    if (!productId || !quantity || quantity < 1) {
      res.status(400);
      throw new Error('Invalid product or quantity in order items');
    }

    const product = await Product.findById(productId);

    if (!product) {
      res.status(404);
      throw new Error(`Product not found with ID: ${productId}`);
    }

    if (product.stockQuantity < quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for "${product.title}". Only ${product.stockQuantity} in stock, but requested ${quantity}.`);
    }

    const itemPrice = product.price;
    totalAmount += itemPrice * quantity;

    snapshotItems.push({
      product: product._id,
      title: product.title,
      quantity,
      price: itemPrice
    });
  }

  // Initialize Razorpay SDK client lazily
  let razorpay;
  try {
    razorpay = getRazorpayInstance();
  } catch (error) {
    res.status(500);
    throw new Error(error.message);
  }

  // Create Razorpay Order options
  const rzpOptions = {
    amount: Math.round(totalAmount * 100), // Razorpay accepts amounts in lowest currency unit (paise)
    currency: 'INR',
    receipt: `receipt_${Date.now()}`
  };

  try {
    const rzpOrder = await razorpay.orders.create(rzpOptions);

    // Save preliminary order details to MongoDB
    const order = new Order({
      user: req.user._id,
      items: snapshotItems,
      totalAmount,
      paymentStatus: 'Pending',
      razorpayOrderId: rzpOrder.id,
      shippingStatus: 'Processing',
      shippingAddress
    });

    await order.save();

    res.status(201).json({
      success: true,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      orderId: order._id,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    res.status(500);
    throw new Error(`Razorpay Order creation failed: ${err.message}`);
  }
});

/**
 * @desc    Verify Razorpay payment signature and finalize order
 * @route   POST /api/checkout/verify-payment
 * @access  Private
 */
export const verifyPayment = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    orderId
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
    res.status(400);
    throw new Error('Please include all required fields for payment verification');
  }

  const order = await Order.findById(orderId);

  if (!order) {
    res.status(404);
    throw new Error(`Order not found with ID: ${orderId}`);
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    res.status(500);
    throw new Error('Razorpay key secret is not configured in the server environment.');
  }

  // Generate server-side HMAC signature for verification
  const dataToSign = `${razorpay_order_id}|${razorpay_payment_id}`;
  const computedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(dataToSign)
    .digest('hex');

  // Convert signatures to buffers for a timing-safe comparison
  const computedBuffer = Buffer.from(computedSignature, 'utf-8');
  const receivedBuffer = Buffer.from(razorpay_signature, 'utf-8');

  // Perform timing-safe equal comparison to prevent timing side-channel attacks
  const isSignatureValid =
    computedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(computedBuffer, receivedBuffer);

  if (isSignatureValid) {
    // 1. Update order payment status
    order.paymentStatus = 'Paid';
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    // 2. Decrement stock on purchased products and save to run validation/pre-save hooks
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stockQuantity = Math.max(0, product.stockQuantity - item.quantity);
        await product.save();
      }
    }

    res.json({
      success: true,
      message: 'Payment verified and order finalized successfully',
      order
    });
  } else {
    // Update order payment status to failed
    order.paymentStatus = 'Failed';
    await order.save();

    res.status(400);
    throw new Error('Payment verification failed: Signature mismatch');
  }
});

/**
 * @desc    Submit Direct UPI Checkout with 12-digit UTR Number
 * @route   POST /api/checkout/upi
 * @access  Public / Guest & Logged-In
 */
export const submitUpiCheckout = asyncHandler(async (req, res) => {
  const { orderId, items, shippingAddress, customer, totalAmount, totalPrice, utrNumber } = req.body;

  if (!utrNumber || !/^\d{12}$/.test(String(utrNumber).trim())) {
    res.status(400);
    throw new Error('Valid 12-digit UTR number is required for direct UPI payment.');
  }

  const generatedOrderId = orderId || `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

  const orderRecord = {
    id: generatedOrderId,
    orderId: generatedOrderId,
    status: 'Pending Verification',
    paymentMethod: 'Direct UPI',
    utrNumber: String(utrNumber).trim(),
    upiId: process.env.UPI_ID || 'sahilsitap28@okaxis',
    customer: customer || {
      name: shippingAddress?.fullName || 'Valued Customer',
      email: shippingAddress?.email || '',
      phone: shippingAddress?.phone || ''
    },
    shippingAddress: typeof shippingAddress === 'string' ? shippingAddress : JSON.stringify(shippingAddress),
    items: items || [],
    totalPrice: totalPrice || totalAmount || 0,
    totalAmount: totalAmount || totalPrice || 0,
    paymentStatus: 'Pending Verification',
    createdAt: new Date().toISOString()
  };

  res.status(201).json({
    success: true,
    orderId: generatedOrderId,
    status: 'Pending Verification',
    utrNumber: String(utrNumber).trim(),
    order: orderRecord,
    message: 'Direct UPI Order received! We are verifying your UPI transaction.'
  });
});

