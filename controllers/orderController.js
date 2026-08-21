import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { processOrderPayment } from '../services/inventoryService.js';
import { db } from '../src/lib/firebase.ts';
import { doc, updateDoc } from 'firebase/firestore';

// Fallback in-memory orders if DB is empty or initializing
let mockOrders = [];

export const getOrders = async (req, res) => {
  try {
    let mongoOrders = [];
    try {
      mongoOrders = await Order.find({}).sort({ createdAt: -1 }).populate('user', 'name email').lean();
    } catch (dbErr) {
      console.warn('MongoDB Orders fetch notice:', dbErr.message);
    }

    const ordersToReturn = mongoOrders.length > 0 ? mongoOrders : mockOrders;

    res.json({
      success: true,
      orders: ordersToReturn,
      data: {
        items: ordersToReturn,
        pagination: { page: 1, limit: ordersToReturn.length, total: ordersToReturn.length }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving orders.' });
  }
};

export const createOrder = async (req, res) => {
  try {
    const { email, items, shippingAddress, taxAmount = 0, shippingAmount = 0, discountAmount = 0, customerNotes = '', adminNotes = '' } = req.body;

    if (!email || !Array.isArray(items) || items.length === 0 || !shippingAddress) {
      return res.status(400).json({ success: false, message: 'Missing required order fields' });
    }

    const enrichedItems = [];
    let subtotal = 0;

    for (const it of items) {
      let unitPrice = it.price || 0;
      let title = it.title || it.name || 'Aquatic Specimen';
      let sku = it.sku || '';

      if (it.productId) {
        try {
          const product = await Product.findById(it.productId);
          if (product) {
            unitPrice = product.price;
            title = product.title || product.name || title;
            sku = product.sku || sku;
          }
        } catch (e) {}
      }

      const lineTotal = Number((unitPrice * (it.quantity || 1)).toFixed(2));
      subtotal += lineTotal;

      enrichedItems.push({
        productId: it.productId,
        product: it.productId,
        title,
        name: title,
        sku,
        variant: it.variant || {},
        quantity: it.quantity || 1,
        price: unitPrice,
        lineTotal
      });
    }

    const totalAmount = Number((subtotal + Number(taxAmount) + Number(shippingAmount) - Number(discountAmount)).toFixed(2));

    const newOrder = new Order({
      userId: req.user ? req.user._id : null,
      email,
      items: enrichedItems,
      subtotal,
      taxAmount,
      shippingAmount,
      discountAmount,
      totalAmount,
      shippingAddress,
      customerNotes: String(customerNotes).trim(),
      adminNotes: String(adminNotes).trim(),
      paymentStatus: 'Pending',
      fulfillmentStatus: 'Unfulfilled',
      shippingStatus: 'Unfulfilled'
    });

    const savedOrder = await newOrder.save();
    res.status(201).json({ success: true, orderId: savedOrder._id, order: savedOrder });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to create order.' });
  }
};

export const updatePaymentStatus = async (req, res) => {
  try {
    const { orderId, paymentStatus } = req.body;
    if (!orderId || !['Pending', 'Paid', 'Refunded', 'PartiallyRefunded', 'Failed'].includes(paymentStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status payload' });
    }

    let order = await Order.findById(orderId);
    if (!order) {
      // Fallback for mock orders
      const mockIdx = mockOrders.findIndex(o => o.id === orderId || o._id === orderId);
      if (mockIdx !== -1) {
        mockOrders[mockIdx].paymentStatus = paymentStatus;
        return res.json({ success: true, order: mockOrders[mockIdx] });
      }
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.paymentStatus = paymentStatus;
    if (paymentStatus === 'Paid') {
      const lowStockAlerts = await processOrderPayment(order);
      console.log('Low-stock alerts post payment:', lowStockAlerts);
    }

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({ success: false, message: 'Failed to update payment status.' });
  }
};

export const updateFulfillmentStatus = async (req, res) => {
  try {
    const { orderId, fulfillmentStatus, trackingInfo } = req.body;
    const targetId = orderId || req.params.id;
    const targetStatus = fulfillmentStatus || req.body.status;

    if (!targetId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' });
    }

    let order = await Order.findById(targetId);
    if (!order) {
      const mockIdx = mockOrders.findIndex(o => o.id === targetId || o._id === targetId);
      if (mockIdx !== -1) {
        mockOrders[mockIdx].fulfillmentStatus = targetStatus;
        mockOrders[mockIdx].status = targetStatus;
        mockOrders[mockIdx].shippingStatus = targetStatus;
        return res.json({ success: true, order: mockOrders[mockIdx] });
      }
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (targetStatus) {
      order.fulfillmentStatus = targetStatus;
      order.shippingStatus = targetStatus;
    }

    if (trackingInfo && Array.isArray(trackingInfo)) {
      order.trackingInfo = trackingInfo;
    }

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    console.error('Error updating fulfillment status:', error);
    res.status(500).json({ success: false, message: 'Failed to update fulfillment status.' });
  }
};

export const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  console.log(`[API] Processing status update for Order: ${id} -> ${status} (${req.method})`);

  if (!id || !status) {
    return res.status(400).json({ success: false, message: 'Order ID and status are required.' });
  }

  try {
    // 1. Update MongoDB
    let order = await Order.findById(id);
    if (order) {
      order.fulfillmentStatus = status;
      order.shippingStatus = status;
      await order.save();
    } else {
      console.warn(`[API] Order ${id} not found in MongoDB, proceeding with Firestore-only update or mock check.`);
    }

    // 2. Sync with Firestore
    try {
      const firestoreRef = doc(db, 'orders', id);
      await updateDoc(firestoreRef, { 
        status, 
        updatedAt: new Date().toISOString() 
      });
      console.log(`[API] Firestore sync successful for Order: ${id}`);
    } catch (fsErr) {
      console.warn(`[API] Firestore sync failed for Order: ${id}:`, fsErr.message);
      // We don't fail the whole request if Firestore sync fails, as the primary DB (MongoDB) or mock might have succeeded
    }

    // 3. Update local/mock memory
    const orderIndex = mockOrders.findIndex((o) => o.id === id || o._id === id);
    if (orderIndex !== -1) {
      mockOrders[orderIndex].status = status;
      mockOrders[orderIndex].fulfillmentStatus = status;
      mockOrders[orderIndex].shippingStatus = status;
      mockOrders[orderIndex].updatedAt = new Date().toISOString();
      return res.json({ success: true, order: mockOrders[orderIndex] });
    }

    if (order) {
      return res.json({ success: true, order });
    }

    // Fallback if it was a totally new record (unlikely in status update but for robustness)
    const newOrder = { id, status, fulfillmentStatus: status, shippingStatus: status, updatedAt: new Date().toISOString() };
    mockOrders.unshift(newOrder);
    res.json({ success: true, order: newOrder });
  } catch (error) {
    console.error(`[API ERROR] Failed to update order ${id}:`, error);
    res.status(500).json({ success: false, message: `Failed to update order status: ${error.message}` });
  }
};
