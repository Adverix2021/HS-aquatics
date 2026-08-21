import express from 'express';
import {
  getOrders,
  createOrder,
  updatePaymentStatus,
  updateFulfillmentStatus,
  updateOrderStatus
} from '../controllers/orderController.js';
import { getSalesAnalytics } from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/sales-analytics', getSalesAnalytics);
router.get('/', getOrders);
router.get('/orders', getOrders);
router.post('/', createOrder);

// Order Status Update Routes - Support POST, PATCH and PUT
router.post('/:id/status', updateOrderStatus);
router.put('/:id/status', updateOrderStatus);
router.patch('/:id/status', updateOrderStatus);

// Support nested paths just in case
router.post('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/status', updateOrderStatus);
router.patch('/orders/:id/status', updateOrderStatus);

// Shipping & Payment Status
router.put('/:id/payment', updatePaymentStatus);
router.patch('/:id/payment', updatePaymentStatus);
router.put('/:id/fulfillment', updateFulfillmentStatus);
router.patch('/:id/fulfillment', updateFulfillmentStatus);

// Explicit OPTIONS preflight handler for the status route
router.options('/:id/status', (req, res) => {
  res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.status(204).send();
});

export default router;
