import { randomUUID } from 'node:crypto';
import { handleCors } from '../../server/cors.js';
import { getAdminFirestore } from '../../server/firebaseAdmin.js';
import { readJsonBody, sendApiError } from '../../server/http.js';
import { calculateOrder } from '../../server/orderPricing.js';

const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

export default async function handler(req, res) {
  if (handleCors(req, res)) {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!KEY_ID || !KEY_SECRET) {
    return res.status(503).json({ error: 'Razorpay credentials are not configured.' });
  }

  try {
    const orderDetails = await calculateOrder(getAdminFirestore(), readJsonBody(req));

    const appOrderId = `sw_${randomUUID().replace(/-/g, '')}`;
    const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: orderDetails.amountPaise,
        currency: 'INR',
        receipt: appOrderId
      })
    });

    const razorpayOrder = await rzpRes.json();
    if (!rzpRes.ok) {
      return res.status(rzpRes.status).json({
        error: razorpayOrder?.error?.description || 'Failed to create Razorpay order.'
      });
    }

    return res.status(200).json({
      keyId: KEY_ID,
      order: {
        id: appOrderId,
        total: orderDetails.total,
        subtotal: orderDetails.subtotal,
        discount: orderDetails.discount,
        couponCode: orderDetails.couponCode,
        deliveryFee: orderDetails.deliveryFee,
        items: orderDetails.items
      },
      razorpayOrder
    });
  } catch (err) {
    return sendApiError(res, err);
  }
}
