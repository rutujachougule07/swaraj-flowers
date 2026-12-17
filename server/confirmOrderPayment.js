import { HttpError } from './http.js';

export async function confirmOrderPayment(db, orderRef, payment) {
  return db.runTransaction(async (transaction) => {
    const orderSnapshot = await transaction.get(orderRef);
    if (!orderSnapshot.exists) throw new HttpError(404, 'Order was not found.');

    const order = orderSnapshot.data();
    if (order.razorpayOrderId !== payment.order_id) {
      throw new HttpError(400, 'Payment does not match this order.');
    }
    if (payment.amount !== order.amountPaise || payment.currency !== 'INR') {
      throw new HttpError(400, 'The payment amount does not match this order.');
    }
    if (order.status !== 'Payment Pending' && order.razorpayPaymentId === payment.id) {
      return { ...order, id: orderSnapshot.id };
    }
    if (order.status !== 'Payment Pending' || payment.status !== 'captured') {
      throw new HttpError(409, 'Payment has not been captured for this order.');
    }

    const confirmedAt = new Date().toISOString();
    const updates = {
      status: 'Confirmed',
      paymentMethod: `Razorpay${payment.method ? ` (${payment.method})` : ''}`,
      razorpayPaymentId: payment.id,
      paidAt: confirmedAt
    };
    transaction.update(orderRef, updates);
    return { ...order, ...updates, id: orderSnapshot.id };
  });
}
