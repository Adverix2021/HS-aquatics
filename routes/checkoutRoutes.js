import express from 'express';
import { createOrder, verifyPayment, submitUpiCheckout } from '../controllers/checkoutController.js';
import { protectRoute } from '../middleware/authMiddleware.js';

const router = express.Router();

// Direct UPI Checkout endpoint (Guest or Authenticated)
router.post('/upi', submitUpiCheckout);

// Protected Checkout Routes (Authenticated customers)
router.post('/create-order', protectRoute, createOrder);
router.post('/verify-payment', protectRoute, verifyPayment);

export default router;

