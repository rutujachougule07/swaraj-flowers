import crypto from 'crypto';
import { handleCors } from '../../server/cors.js';

const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

export default async function handler(req, res) {
  if (handleCors(req, res)) {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!KEY_SECRET) {
    return res.status(503).json({ verified: false, error: 'Razorpay credentials are not configured.' });
  }

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ verified: false, error: 'Missing Razorpay payment details.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ verified: false, error: 'Invalid payment signature.' });
    }

    return res.status(200).json({ verified: true, paymentId: razorpay_payment_id });
  } catch (err) {
    return res.status(500).json({ verified: false, error: err.message || 'Verification failed.' });
  }
}
