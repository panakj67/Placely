import Razorpay from 'razorpay';
import crypto from 'crypto';
import { User } from '../models/User.js';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || ''
});

export async function createOrder(req, res) {
  try {
    const { amountRupees } = req.body || {};
    // default to 199 INR if not provided
    const rupees = Number(amountRupees) || 199;
    const amount = Math.round(rupees * 100); // paise

    // Receipt must be max 40 chars - use timestamp only
    const receipt = `ord_${Date.now().toString().slice(-10)}`;

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt,
      payment_capture: 1,
    });

    return res.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (err) {
    console.error('createOrder error', err?.message || err);
    return res.status(500).json({ message: 'Failed to create order', error: err?.message || String(err) });
  }
}

export async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification fields' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    // mark user as premium
    await User.findByIdAndUpdate(req.user.id, { $set: { isPremium: true } });

    return res.json({ message: 'Payment verified, subscription activated' });
  } catch (err) {
    console.error('verifyPayment error', err?.message || err);
    return res.status(500).json({ message: 'Payment verification failed', error: err?.message || String(err) });
  }
}
