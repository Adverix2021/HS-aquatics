import express from 'express';
import { registerUser, loginUser, verifyAdminToken } from '../controllers/authController.js';

const router = express.Router();

// Public auth endpoints
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/admin/login', loginUser);
router.get('/verify-token', verifyAdminToken);
router.get('/admin/verify-token', verifyAdminToken);

export default router;

