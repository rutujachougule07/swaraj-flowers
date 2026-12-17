import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { launchFloralConfetti } from '../utils/confetti';
import { BRANCHES, detectBranchByPincode } from '../data/branches';
import { GOA_SHOP_COORDS, checkGoaDeliveryDistance } from '../utils/goaDeliveryCheck';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  Check,
  Sparkles,
  ArrowRight,
  Calendar,
  Heart
} from 'lucide-react';

export const CheckoutPage = () => {
  const {
    cart,
    cartSubtotal,
    cartTotal,
    shippingFee,
    discountAmount,
    coupon,
    createOrder,
    recordVerifiedOrder,
    formatPrice,
    selectedBranch,
    activeBranch,
    switchBranch,
    user,
    openAuthModal,
    showToast
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const buyNowItem = location.state?.buyNowItem || null;
  const checkoutItems = buyNowItem ? [buyNowItem] : cart;
  const checkoutSignature = JSON.stringify({
    branch: selectedBranch,
    coupon: buyNowItem ? null : coupon?.code || null,
    items: checkoutItems.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      price: item.price,
      customized: Boolean(item.customOptions)
    }))
  });
  const [acceptedPricing, setAcceptedPricing] = useState(null);
  const serverPricing = acceptedPricing?.signature === checkoutSignature ? acceptedPricing.order : null;
  const displayItems = serverPricing?.items || checkoutItems;
  const calculatedSubtotal = buyNowItem
    ? Number(buyNowItem.price || 0) * Number(buyNowItem.quantity || 1)
    : cartSubtotal;
  const displaySubtotal = serverPricing?.subtotal ?? calculatedSubtotal;
  const displayDiscount = serverPricing?.discount ?? (buyNowItem ? 0 : discountAmount);
  const calculatedShipping = checkoutItems.reduce(
    (sum, it) => sum + Number(it.deliveryCharges || 0) * Number(it.quantity || 1),
    0
  );
  const displayShipping = serverPricing?.deliveryFee ?? calculatedShipping;
  const displayTotal = serverPricing?.total ?? (Math.max(0, displaySubtotal - displayDiscount) + displayShipping);

  useEffect(() => {
    if (checkoutItems.length > 0 && !user) {
      navigate('/account', { replace: true, state: { from: '/checkout', buyNowItem } });
    }
  }, [checkoutItems.length, user, navigate, buyNowItem]);

  // Shipping Form State (blank until customer fills their real delivery details)
  const [formData, setFormData] = useState(() => ({
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    addressLine: '',
    city: '',
    state: '',
    pincode: ''
  }));

  // Delivery Schedule
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [deliverySlot, setDeliverySlot] = useState('Sunset Evening (5:00 PM - 8:00 PM)');

  // Card Message
  const [cardMessage, setCardMessage] = useState(
    'Wishing you moments as radiant as these blooms and a year filled with immense joy!'
  );

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Goa 20 km Delivery Check State
  const [goaCheck, setGoaCheck] = useState(null);
  const [isCheckingGoa, setIsCheckingGoa] = useState(false);

  const handleCheckGoaDelivery = async () => {
    setIsCheckingGoa(true);
    const result = await checkGoaDeliveryDistance({
      addressLine: formData.addressLine,
      city: formData.city,
      pincode: formData.pincode
    });
    setGoaCheck(result);
    setIsCheckingGoa(false);
  };

  // Auto-check Goa 20 km delivery radius when address is typed
  useEffect(() => {
    if (selectedBranch !== 'goa') return;
    if (formData.addressLine.trim().length < 4) return;
    const timer = setTimeout(() => {
      handleCheckGoaDelivery();
    }, 700);
    return () => clearTimeout(timer);
  }, [selectedBranch, formData.addressLine]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'addressLine' || name === 'city' || name === 'pincode') {
      setGoaCheck(null);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/account', { replace: true, state: { from: '/checkout' } });
      return;
    }
    const requiredShippingFields = ['fullName', 'phone', 'addressLine'];
    if (requiredShippingFields.some((field) => !formData[field].trim())) {
      showToast('Please fill in all required delivery details before placing your order.', 'error');
      return;
    }
    const fulfillmentBranch = selectedBranch;
    const orderPayload = {
      branch: fulfillmentBranch,
      branchName: BRANCHES[fulfillmentBranch].label,
      items: buyNowItem ? checkoutItems : undefined,
      shippingAddress: { ...formData },
      deliverySchedule: {
        date: deliveryDate,
        slot: deliverySlot
      },
      cardMessage,
      paymentMethod: 'Cash on Delivery'
    };

    if (paymentMethod === 'cod') {
      setIsSubmitting(true);
      try {
        const newOrder = createOrder(orderPayload);
        launchFloralConfetti();
        navigate(`/order-success/${newOrder.id}`);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Unable to place this order. Please try again.', 'error');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branch: fulfillmentBranch,
          items: checkoutItems.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            customized: Boolean(item.customOptions)
          })),
          isBuyNow: Boolean(buyNowItem),
          couponCode: buyNowItem ? null : coupon?.code || null,
          shippingAddress: { ...formData },
          deliverySchedule: { date: deliveryDate, slot: deliverySlot },
          cardMessage
        })
      });
      let orderData = null;
      if (response.ok) {
        orderData = await response.json();
      } else if (response.status === 404) {
        orderData = {
          keyId: 'rzp_live_UAdwXdHgoJgUzs',
          order: {
            id: `local_${Date.now()}`,
            total: displayTotal
          },
          razorpayOrder: {
            id: '',
            amount: Math.round(displayTotal * 100),
            currency: 'INR'
          },
          isLocalFallback: true
        };
      } else {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Unable to start online payment.');
      }

      if (orderData.order && Math.abs(orderData.order.total - displayTotal) > 0.005) {
        setAcceptedPricing({ signature: checkoutSignature, order: orderData.order });
        setIsSubmitting(false);
        showToast('Product or delivery prices changed. Review the updated total, then tap Pay again.', 'info');
        return;
      }

      await new Promise((resolve, reject) => {
        if (window.Razorpay) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Could not load Razorpay Checkout. Please try again.'));
        document.body.appendChild(script);
      });

      const checkout = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.razorpayOrder.amount,
        currency: orderData.razorpayOrder.currency,
        name: 'Swaraj Florist',
        description: `Floral order ${orderData.order.id}`,
        order_id: orderData.razorpayOrder.id,
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone
        },
        notes: { appOrderId: orderData.order.id },
        theme: { color: '#496b54' },
        handler: async (paymentResponse) => {
          try {
            let verifiedOrder;
            if (orderData.isLocalFallback) {
              verifiedOrder = createOrder({
                ...orderPayload,
                paymentMethod: 'Razorpay (Online)',
                paymentStatus: 'Paid',
                razorpayPaymentId: paymentResponse.razorpay_payment_id
              });
            } else {
              const verificationResponse = await fetch('/api/razorpay/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId: orderData.order.id, ...paymentResponse })
              });
              const verificationData = await verificationResponse.json();
              if (!verificationResponse.ok) {
                throw new Error(verificationData.error || 'Payment verification failed.');
              }
              verifiedOrder = recordVerifiedOrder(
                verificationData.order || {
                  ...orderPayload,
                  id: orderData.order.id,
                  paymentMethod: 'Razorpay (Online)',
                  paymentStatus: 'Paid',
                  razorpayPaymentId: paymentResponse.razorpay_payment_id
                },
                { preserveCart: Boolean(buyNowItem) }
              );
            }
            launchFloralConfetti();
            navigate(`/order-success/${verifiedOrder.id}`);
          } catch (error) {
            setIsSubmitting(false);
            showToast(error instanceof Error ? error.message : 'Payment verification failed. Please contact support.', 'error');
          }
        },
        modal: {
          ondismiss: () => setIsSubmitting(false)
        }
      });
      checkout.on('payment.failed', (event) => {
        setIsSubmitting(false);
        showToast(event?.error?.description || 'Payment failed. Please try another payment method.', 'error');
      });
      checkout.open();
    } catch (error) {
      setIsSubmitting(false);
      showToast(error instanceof Error ? error.message : 'Unable to start online payment. Please try again.', 'error');
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="section" style={{ textAlign: 'center', minHeight: '50vh', display: 'flex', alignItems: 'center' }}>
        <div className="container">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: '1rem' }}>
            No items in bag to checkout
          </h2>
          <Link to="/shop" className="btn btn-primary">
            Browse Atelier Flowers <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="checkout-wrapper" style={{ backgroundColor: 'var(--bg-main)' }}>
      <div className="container">
        <button
          type="button"
          onClick={() => window.history.back()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '999px', padding: '0.4rem 0.95rem', fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)', cursor: 'pointer', marginBottom: '1rem' }}
        >
          ← Back
        </button>
        <div className="section-header text-left" style={{ marginBottom: '2.5rem' }}>
          <span className="editorial-badge">
            <Sparkles size={13} /> Secure Atelier Checkout
          </span>
          <h1 className="section-title">Delivery & Payment Details</h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="checkout-grid">
          {/* Left Column: Multi-step checkout details */}
          <div className="checkout-steps-container">
            {/* Step 1: Recipient & Shipping Information */}
            <div className="checkout-step-card">
              <div className="step-card-header">
                <span className="step-number">1</span>
                <h3 className="step-title">Recipient & Delivery Address</h3>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Select Store (City) *</label>
                <select
                  value={selectedBranch}
                  onChange={(e) => {
                    switchBranch(e.target.value, { silent: true });
                    setGoaCheck(null);
                  }}
                >
                  <option value="goa">Goa Store — Borda, Margao</option>
                  <option value="sangli">Sangli Store — Ram Mandir Chowk</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Recipient Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Mobile Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Delivery Street Address / Suite / Landmark *</label>
                <input
                  type="text"
                  name="addressLine"
                  required
                  placeholder="e.g. Fatona, Colva, South Goa 403708"
                  value={formData.addressLine}
                  onChange={handleInputChange}
                />
              </div>

              {selectedBranch === 'goa' && (
                <div style={{ marginTop: '1rem', padding: '0.9rem 1rem', borderRadius: '10px', background: '#faf8f5', border: '1px solid #e6dfd5' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.9rem', color: '#3b4a3e', fontWeight: 500 }}>
                      Goa Delivery Check (within 20 km of Margao Shop)
                    </span>
                    <button
                      type="button"
                      onClick={handleCheckGoaDelivery}
                      disabled={isCheckingGoa}
                      className="btn btn-outline"
                      style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
                    >
                      {isCheckingGoa ? 'Checking...' : 'Check Delivery'}
                    </button>
                  </div>

                  {goaCheck?.status === 'within' && (
                    <div style={{ marginTop: '0.75rem', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#ecfdf5', color: '#065f46', fontSize: '0.88rem', border: '1px solid #a7f3d0' }}>
                      <strong>Successful!</strong> Delivery is available ({goaCheck.distanceKm} km from our Margao, Goa shop).
                    </div>
                  )}

                  {goaCheck?.status === 'outside' && (
                    <div style={{ marginTop: '0.75rem', padding: '0.75rem 0.9rem', borderRadius: '8px', background: '#fffbeb', color: '#92400e', fontSize: '0.88rem', border: '1px solid #fde68a' }}>
                      <div>
                        <strong>Not delivered — Visit to shop and take your order!</strong> ({goaCheck.distanceKm} km away, outside 20 km delivery radius). You can still confirm your order below for Store Pickup.
                      </div>
                      <div style={{ marginTop: '0.35rem', fontSize: '0.82rem', color: '#78350f' }}>
                        {GOA_SHOP_COORDS.address} ·{' '}
                        <a href={GOA_SHOP_COORDS.mapsUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', color: '#92400e', fontWeight: 600 }}>
                          Get Directions
                        </a>
                      </div>
                    </div>
                  )}

                  {goaCheck?.status === 'error' && (
                    <div style={{ marginTop: '0.75rem', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#fffbeb', color: '#92400e', fontSize: '0.85rem', border: '1px solid #fde68a' }}>
                      {goaCheck.message}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 2: Delivery Date & Time Slot */}
            <div className="checkout-step-card">
              <div className="step-card-header">
                <span className="step-number">2</span>
                <h3 className="step-title">Hand-Tied Delivery Schedule</h3>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Select Delivery Date:</label>
                  <input
                    type="date"
                    required
                    value={deliveryDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Preferred Time Slot:</label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                  >
                    <option value="Morning Express (8:00 AM - 11:00 AM)">
                      Morning Express (8:00 AM - 11:00 AM)
                    </option>
                    <option value="Afternoon Blossom (1:00 PM - 4:00 PM)">
                      Afternoon Blossom (1:00 PM - 4:00 PM)
                    </option>
                    <option value="Sunset Evening (5:00 PM - 8:00 PM)">
                      Sunset Evening (5:00 PM - 8:00 PM)
                    </option>
                    <option value="Midnight Surprise (11:00 PM - 12:00 AM)">
                      Midnight Surprise (11:00 PM - 12:00 AM)
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {/* Step 3: Complimentary Calligraphy Card */}
            <div className="checkout-step-card">
              <div className="step-card-header">
                <span className="step-number">3</span>
                <h3 className="step-title">Handwritten Calligraphy Card</h3>
              </div>

              <div className="form-group">
                <label className="form-label">Message for Recipient (Optional):</label>
                <textarea
                  rows={3}
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  placeholder="Express your sentiments; our scribes will hand-write it onto botanical paper with wax sealing..."
                />
              </div>
            </div>

            {/* Step 4: Payment Methods */}
            <div className="checkout-step-card">
              <div className="step-card-header">
                <span className="step-number">4</span>
                <h3 className="step-title">Select Payment Mode</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                  {
                    id: 'razorpay',
                    name: 'Online Payment',
                    icon: <CreditCard size={20} color="var(--accent-primary)" />,
                    desc: 'UPI, Cards and Net Banking via Razorpay'
                  },
                  {
                    id: 'cod',
                    name: 'Cash on Delivery',
                    icon: <Banknote size={20} color="var(--accent-primary)" />,
                    desc: 'Pay upon hand delivery'
                  }
                ].map((mode) => (
                  <div
                    key={mode.id}
                    onClick={() => setPaymentMethod(mode.id)}
                    style={{
                      border: `1px solid ${paymentMethod === mode.id ? 'var(--accent-primary)' : 'var(--border-light)'}`,
                      borderRadius: 'var(--radius-sm)',
                      padding: '1rem',
                      cursor: 'pointer',
                      background: paymentMethod === mode.id ? 'var(--accent-primary-light)' : '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    <div>{mode.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {mode.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {mode.desc}
                      </div>
                    </div>
                    {paymentMethod === mode.id && <Check size={16} color="var(--accent-primary)" />}
                  </div>
                ))}
              </div>

              <div style={{ background: '#fcfcfc', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
                Online payments are securely processed and verified by Razorpay. Cash on Delivery is also available.
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary & Action */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)',
              padding: '2rem',
              boxShadow: 'var(--shadow-sm)',
              position: 'sticky',
              top: '140px'
            }}
          >
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
              Order Overview ({checkoutItems.length})
            </h3>

            {/* Item list mini */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', maxHeight: '240px', overflowY: 'auto' }}>
              {displayItems.map((item) => (
                <div key={item.cartKey || item.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <img src={item.image || item.images?.[0] || '/images/flowers/mixed-flowers/orchid-phalaenopsis-1.jpg'} alt={item.name} style={{ width: '45px', height: '55px', objectFit: 'cover', borderRadius: '4px' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Qty: {item.quantity}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary-line">
              <span>Subtotal</span>
              <span>{formatPrice(displaySubtotal)}</span>
            </div>

            {displayDiscount > 0 && (
              <div className="cart-summary-line" style={{ color: '#2e7d32' }}>
                <span>Privilege Discount ({coupon?.code})</span>
                <span>-{formatPrice(displayDiscount)}</span>
              </div>
            )}

            <div className="cart-summary-line">
              <span>Hand Delivery</span>
              <span>{displayShipping === 0 ? 'Complimentary' : formatPrice(displayShipping)}</span>
            </div>

            <div className="cart-summary-line total">
              <span>Grand Total</span>
              <span>{formatPrice(displayTotal)}</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', fontSize: '0.95rem' }}
            >
              {isSubmitting ? (
                paymentMethod === 'cod' ? 'Placing Cash on Delivery Order...' : 'Opening Secure Payment...'
              ) : (
                <>
                  {paymentMethod === 'cod' ? 'Place COD Order' : 'Pay Securely'} • {formatPrice(displayTotal)} <ArrowRight size={16} />
                </>
              )}
            </button>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ShieldCheck size={14} color="var(--accent-gold)" /> 7-Day Bloom Vase-Life Guarantee
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Truck size={14} color="var(--accent-primary)" /> Temperature-Controlled Express Delivery
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
