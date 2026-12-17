import { createHmac, timingSafeEqual } from 'node:crypto';
import { getAdminFirestore } from '../../server/firebaseAdmin.js';
import { confirmOrderPayment } from '../../server/confirmOrderPayment.js';
import { HttpError, sendApiError } from '../../server/http.js';

export const config = { api: { bodyParser: false } };

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

function signatureMatches(rawBody, signature, secret) {
  if (typeof signature !== 'string' || !/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const received = Buffer.from(signature, 'hex');
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new Error('RAZORPAY_WEBHOOK_SECRET is not configured.');
    const rawBody = await readRawBody(req);
    const signature = req.headers['x-razorpay-signature'];
    if (!signatureMatches(rawBody, signature, secret)) {
      throw new HttpError(400, 'Webhook signature could not be verified.');
    }

    let event;
    try {
      event = JSON.parse(rawBody.toString('utf8'));
    } catch {
      throw new HttpError(400, 'Webhook body must be valid JSON.');
    }
    if (event.event !== 'payment.captured') {
      return res.status(200).json({ received: true });
    }

    const payment = event.payload?.payment?.entity;
    if (!payment?.order_id || !payment?.id) {
      throw new HttpError(400, 'Captured payment details are incomplete.');
    }
    const db = getAdminFirestore();
    const orderSnapshot = await db.collection('orders')
      .where('razorpayOrderId', '==', payment.order_id)
      .limit(1)
      .get();
    if (orderSnapshot.empty) throw new HttpError(404, 'Order was not found.');

    await confirmOrderPayment(db, orderSnapshot.docs[0].ref, payment);
    return res.status(200).json({ received: true });
  } catch (error) {
    return sendApiError(res, error);
  }
}
