import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateOrder } from './orderPricing.js';

const products = [
  {
    id: 'rose',
    data: () => ({
      id: 'rose',
      name: 'Rose Bouquet',
      price: 999,
      category: 'bouquets',
      branches: ['goa', 'sangli'],
      images: ['/rose.jpg']
    })
  },
  {
    id: 'wedding',
    data: () => ({
      id: 'wedding',
      name: 'Wedding Bouquet',
      price: 5000,
      category: 'wedding',
      branches: ['sangli']
    })
  },
  {
    id: 'premium',
    data: () => ({
      id: 'premium',
      name: 'Premium Bouquet',
      price: 3000,
      category: 'bouquets',
      branches: ['goa', 'sangli']
    })
  }
];

const makeDb = (coupons = []) => ({
  collectionGroup: () => ({ get: async () => ({ docs: products }) }),
  collection: () => ({
    doc: () => ({
      get: async () => ({ exists: true, data: () => ({ coupons }) })
    })
  })
});

const baseOrder = {
  branch: 'goa',
  items: [{ id: 'rose', quantity: 1 }],
  shippingAddress: { fullName: 'Test Customer', phone: '123', addressLine: 'Test address' },
  deliverySchedule: {
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    slot: 'Evening'
  }
};

test('calculates payment amount from catalog price, active coupon, and branch shipping', async () => {
  const db = makeDb([{ code: 'BLOOM10', type: 'percent', value: 10, active: true }]);
  const order = await calculateOrder(db, {
    ...baseOrder,
    items: [{ id: 'rose', quantity: 1, price: 1 }],
    couponCode: 'bloom10'
  });

  assert.equal(order.items[0].price, 999);
  assert.equal(order.discount, 100);
  assert.equal(order.deliveryFee, 199);
  assert.equal(order.total, 1098);
});

test('applies the selected branch free-shipping threshold', async () => {
  const order = await calculateOrder(makeDb(), {
    ...baseOrder,
    items: [{ id: 'premium', quantity: 1 }]
  });

  assert.equal(order.deliveryFee, 0);
  assert.equal(order.total, 3000);
});

test('does not apply cart coupons to buy-now orders', async () => {
  const db = makeDb([{ code: 'BLOOM10', type: 'percent', value: 10, active: true }]);
  const order = await calculateOrder(db, {
    ...baseOrder,
    isBuyNow: true,
    couponCode: 'BLOOM10'
  });

  assert.equal(order.discount, 0);
  assert.equal(order.couponCode, null);
});

test('rejects products unavailable at the selected branch and customized prices', async () => {
  await assert.rejects(
    () => calculateOrder(makeDb(), { ...baseOrder, items: [{ id: 'wedding', quantity: 1 }] }),
    /unavailable/
  );
  await assert.rejects(
    () => calculateOrder(makeDb(), { ...baseOrder, items: [{ id: 'rose', quantity: 1, customized: true }] }),
    /Customized bouquets/
  );
});
