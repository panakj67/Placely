import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { createOrder, verifyPayment } from '../controllers/payments.controller.js';

const router = Router();

router.post('/create-order', requireAuth, createOrder);
router.post('/verify', requireAuth, verifyPayment);

export default router;
