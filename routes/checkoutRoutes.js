import express from 'express';
import { createOrder, verifyPayment } from '../controllers/checkoutController.js';
import { protectRoute } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected Checkout Routes (Authenticated customers only)
router.post('/create-order', protectRoute, createOrder);
router.post('/verify-payment', protectRoute, verifyPayment);

export default router;
