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
router.put('/:id/payment', updatePaymentStatus);
router.put('/:id/fulfillment', updateFulfillmentStatus);
router.put('/:id/status', updateOrderStatus);
router.patch('/:id/status', updateOrderStatus);
router.put('/orders/:id/status', updateOrderStatus);
router.patch('/orders/:id/status', updateOrderStatus);

export default router;
