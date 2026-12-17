import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmOrderPayment } from './confirmOrderPayment.js';

function makeDb(order) {
  return {
    runTransaction: async (operation) =>
      operation({
        get: async () => ({
          exists: true,
          id: 'SF-GOA-1',
          data: () => ({ ...order })
        }),
        update: (_ref, updates) => Object.assign(order, updates)
      })
  };
}

const payment = {
  id: 'pay_123',
  order_id: 'order_123',
  amount: 119800,
  currency: 'INR',
  status: 'captured',
  method: 'upi'
};

test('confirms an order only for a captured payment matching the stored amount', async () => {
  const order = {
    status: 'Payment Pending',
    razorpayOrderId: payment.order_id,
    amountPaise: payment.amount
  };
  const result = await confirmOrderPayment(makeDb(order), {}, payment);

  assert.equal(result.status, 'Confirmed');
  assert.equal(result.razorpayPaymentId, payment.id);
  assert.equal(result.paymentMethod, 'Razorpay (upi)');
});

test('rejects uncaptured or mismatched payments', async () => {
  const order = {
    status: 'Payment Pending',
    razorpayOrderId: payment.order_id,
    amountPaise: payment.amount
  };
  await assert.rejects(
    () => confirmOrderPayment(makeDb(order), {}, { ...payment, status: 'authorized' }),
    /not been captured/
  );
  await assert.rejects(
    () => confirmOrderPayment(makeDb(order), {}, { ...payment, amount: 1 }),
    /amount does not match/
  );
});

test('handles repeated captured webhooks after an order advances', async () => {
  const order = {
    status: 'Delivered',
    razorpayOrderId: payment.order_id,
    amountPaise: payment.amount,
    razorpayPaymentId: payment.id
  };
  const result = await confirmOrderPayment(makeDb(order), {}, payment);

  assert.equal(result.status, 'Delivered');
});
