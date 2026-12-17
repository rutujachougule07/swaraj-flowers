import fs from 'fs';
import path from 'path';
import { randomUUID } from 'node:crypto';
import { handleCors } from '../../server/cors.js';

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
    const { items = [], amount: explicitAmount } = req.body || {};

    let totalInr = Number(explicitAmount) || 0;
    if (!totalInr && Array.isArray(items) && items.length > 0) {
      const productsPath = path.join(process.cwd(), 'src', 'data', 'products.json');
      const catalog = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
      const catalogMap = new Map(catalog.map((p) => [p.id, p]));

      const subtotal = items.reduce((sum, item) => {
        const prod = catalogMap.get(item.id);
        const unitPrice = Number(prod?.price ?? item.price ?? 999);
        const qty = Math.max(1, Number(item.quantity || 1));
        return sum + unitPrice * qty;
      }, 0);

      const shipping = 0;
      totalInr = Math.max(1, Math.round(subtotal + shipping));
    }

    if (!totalInr || totalInr < 1) {
      return res.status(400).json({ error: 'Invalid order amount.' });
    }

    const appOrderId = `sw_${randomUUID().replace(/-/g, '')}`;
    const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: Math.round(totalInr * 100),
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
      order: { id: appOrderId, total: totalInr },
      razorpayOrder
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
