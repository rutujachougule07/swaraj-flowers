import { BRANCHES, isProductAvailableInBranch, normalizeBranchId } from '../src/data/branches.js';
import { HttpError } from './http.js';

const MAX_ITEMS = 30;
const MAX_QUANTITY = 20;

function requiredText(value, label, maxLength = 200) {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
    throw new HttpError(400, `Please provide a valid ${label}.`);
  }
  return value.trim();
}

export async function calculateOrder(db, body) {
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_ITEMS) {
    throw new HttpError(400, 'Your order must contain between 1 and 30 items.');
  }

  const requestedBranch = typeof body.branch === 'string' ? body.branch.trim().toLowerCase() : '';
  if (!['goa', 'sangli'].includes(requestedBranch)) {
    throw new HttpError(400, 'Please select a valid delivery store.');
  }
  const branchId = normalizeBranchId(body.branch);
  const branch = BRANCHES[branchId];
  const shippingAddress = body.shippingAddress || {};
  const cleanShippingAddress = {
    fullName: requiredText(shippingAddress.fullName, 'recipient name'),
    phone: requiredText(shippingAddress.phone, 'phone number', 30),
    email: typeof shippingAddress.email === 'string' ? shippingAddress.email.trim().slice(0, 254) : '',
    addressLine: requiredText(shippingAddress.addressLine, 'delivery address', 500),
    city: typeof shippingAddress.city === 'string' ? shippingAddress.city.trim().slice(0, 100) : '',
    state: typeof shippingAddress.state === 'string' ? shippingAddress.state.trim().slice(0, 100) : '',
    pincode: typeof shippingAddress.pincode === 'string' ? shippingAddress.pincode.trim().slice(0, 12) : ''
  };
  const deliverySchedule = body.deliverySchedule || {};
  const scheduleDate = requiredText(deliverySchedule.date, 'delivery date', 10);
  const parsedScheduleDate = new Date(`${scheduleDate}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(scheduleDate) ||
    Number.isNaN(parsedScheduleDate.getTime()) ||
    parsedScheduleDate.toISOString().slice(0, 10) !== scheduleDate ||
    scheduleDate < new Date().toISOString().slice(0, 10)
  ) {
    throw new HttpError(400, 'Please provide a valid delivery date.');
  }
  const cleanDeliverySchedule = {
    date: scheduleDate,
    slot: requiredText(deliverySchedule.slot, 'delivery time slot', 100)
  };

  let productSnapshot;
  try {
    productSnapshot = await db.collectionGroup('products').get();
  } catch (error) {
    console.error('Unable to read product catalog for order pricing:', error);
    throw new HttpError(503, 'Product catalog is temporarily unavailable. Please try again.');
  }
  const productsById = new Map();
  productSnapshot.docs.forEach((productDoc) => {
    const data = productDoc.data();
    const id = String(data.id || productDoc.id);
    if (!productsById.has(id)) productsById.set(id, { ...data, id });
  });

  const items = body.items.map((requestedItem) => {
    if (!requestedItem || typeof requestedItem !== 'object' || Array.isArray(requestedItem)) {
      throw new HttpError(400, 'One or more items in your bag are invalid.');
    }
    if (requestedItem.customized) {
      throw new HttpError(400, 'Customized bouquets are not available for online payment yet. Please choose Cash on Delivery.');
    }
    const id = typeof requestedItem.id === 'string' ? requestedItem.id : '';
    const quantity = Number(requestedItem.quantity);
    if (!id || id.length > 200 || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new HttpError(400, 'One or more items in your bag are invalid.');
    }
    const product = productsById.get(id);
    if (!product) {
      throw new HttpError(400, 'A product in your bag is no longer available. Refresh your bag and try again.');
    }
    const price = Number(product.price);
    if (!Number.isFinite(price) || price <= 0 || price > 2_000_000) {
      throw new HttpError(400, `${product.name || 'A product'} has an invalid price and cannot be ordered.`);
    }
    if (!isProductAvailableInBranch(product, branchId)) {
      throw new HttpError(400, `${product.name || 'A product'} is unavailable at the selected store.`);
    }
    return {
      id,
      name: String(product.name || 'Floral arrangement'),
      price,
      originalPrice: Number(product.originalPrice) || price,
      image: product.image || (Array.isArray(product.images) ? product.images[0] : '') || '',
      quantity,
      category: product.category || ''
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;
  let freeShipping = false;
  let couponCode = null;
  const requestedCoupon = !body.isBuyNow && typeof body.couponCode === 'string'
    ? body.couponCode.trim().toUpperCase()
    : '';

  if (requestedCoupon) {
    let configSnapshot;
    try {
      configSnapshot = await db.collection('siteConfig').doc('public').get();
    } catch (error) {
      console.error('Unable to read coupon catalog for order pricing:', error);
      throw new HttpError(503, 'Promo codes are temporarily unavailable. Please try again.');
    }
    const coupons = configSnapshot.exists ? configSnapshot.data()?.coupons : [];
    const coupon = Array.isArray(coupons)
      ? coupons.find((entry) => entry.code === requestedCoupon && entry.active)
      : null;
    if (!coupon) throw new HttpError(400, 'This promo code is invalid or no longer active.');

    const value = Number(coupon.value);
    if (coupon.type === 'percent' && Number.isFinite(value) && value > 0 && value <= 100) {
      discount = Math.round((subtotal * value) / 100);
    } else if (coupon.type === 'flat' && Number.isFinite(value) && value > 0) {
      discount = Math.min(value, subtotal);
    } else if (coupon.type === 'shipping') {
      freeShipping = true;
    } else {
      throw new HttpError(400, 'This promo code is not configured correctly.');
    }
    couponCode = coupon.code;
  }

  const deliveryFee = subtotal >= branch.freeShippingThreshold || freeShipping ? 0 : branch.deliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const amountPaise = Math.round(total * 100);
  if (amountPaise < 100) throw new HttpError(400, 'The order total must be at least ₹1.');

  return {
    branchId,
    branch,
    items,
    subtotal,
    discount,
    couponCode,
    deliveryFee,
    total,
    amountPaise,
    shippingAddress: cleanShippingAddress,
    deliverySchedule: cleanDeliverySchedule,
    cardMessage: typeof body.cardMessage === 'string' ? body.cardMessage.trim().slice(0, 500) : ''
  };
}
