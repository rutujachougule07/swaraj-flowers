import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ShoppingBag,
  Trash2,
  ArrowRight,
  Truck,
  ShieldCheck,
  Calendar,
  Clock
} from 'lucide-react';

export const CartPage = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartTotal,
    shippingFee,
    discountAmount,
    coupon,
    couponError,
    applyCoupon,
    removeCoupon,
    updateCartQuantity,
    removeFromCart,
    freeShippingProgress,
    FREE_SHIPPING_THRESHOLD,
    isEligibleForFreeShipping,
    formatPrice,
    user
  } = useApp();

  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('Afternoon (1:00 PM - 4:00 PM)');
  const [giftNote, setGiftNote] = useState('');

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoInput.trim()) {
      applyCoupon(promoInput);
      setPromoInput('');
    }
  };

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  if (cart.length === 0) {
    return (
      <div className="section" style={{ minHeight: '65vh', display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-section)' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '540px' }}>
          <div
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: 'var(--bg-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem auto',
              color: 'var(--text-secondary)'
            }}
          >
            <ShoppingBag size={32} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Your Shopping Bag is Empty
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>
            Our master florists have harvested rare cultivars and designed bespoke arrangements waiting for your celebration.
          </p>
          <Link to="/shop" className="btn btn-primary" style={{ padding: '0.9rem 2.2rem' }}>
            <span>EXPLORE THE BLOOM COLLECTION</span> <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section" style={{ backgroundColor: 'var(--bg-section)', minHeight: '85vh', padding: '4rem 0 6rem 0' }}>
      <div className="container">
        <div className="section-header text-left" style={{ marginBottom: '2.5rem' }}>
          <span className="editorial-eyebrow">Studio Order Overview</span>
          <h1 className="section-title">YOUR SHOPPING BAG ({cartCount} ITEMS)</h1>
        </div>

        {/* Free Shipping Meter */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            padding: '1.25rem 1.75rem',
            marginBottom: '2.5rem',
            boxShadow: 'var(--shadow-subtle)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', marginBottom: '0.5rem' }}>
            <Truck size={17} color="var(--text-secondary)" />
            {isEligibleForFreeShipping ? (
              <span style={{ color: '#2E7D32', fontWeight: 600 }}>
                Your order qualifies for Complimentary Hand-Delivery!
              </span>
            ) : (
              <span>
                Add <strong style={{ color: 'var(--text-secondary)' }}>{formatPrice(remainingForFree)}</strong> more to unlock Free Express Delivery
              </span>
            )}
          </div>
          <div className="free-shipping-track">
            <div className="free-shipping-progress" style={{ width: `${freeShippingProgress}%` }}></div>
          </div>
        </div>

        {/* Layout Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '3rem', alignItems: 'start' }}>
          {/* Left: Cart Items List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {cart.map((item) => (
              <div
                key={item.cartKey}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  padding: '1.5rem',
                  display: 'flex',
                  gap: '1.5rem',
                  boxShadow: 'var(--shadow-subtle)'
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: '90px', height: '105px', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                />

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', margin: 0, textTransform: 'none' }}>
                        <Link to={`/product/${item.id}`} style={{ color: 'var(--text-primary)' }}>
                          {item.name}
                        </Link>
                      </h3>
                      {item.customOptions && (
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.4 }}>
                          {item.customOptions.summary}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartKey)}
                      style={{ color: 'var(--text-muted)', cursor: 'pointer', background: 'none', border: 'none' }}
                      title="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '1rem' }}>
                    <div className="cart-qty-picker">
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span className="cart-qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Special Instructions & Note */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '1.75rem' }}>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                Complimentary Botanical Greeting Card
              </h4>
              <textarea
                rows={3}
                placeholder="Include a heartfelt hand-written calligraphy sentiment with this bouquet..."
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                style={{ width: '100%', border: '1px solid var(--border-color)', padding: '0.75rem', fontSize: '0.85rem' }}
              ></textarea>
            </div>
          </div>

          {/* Right: Order Summary Card */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '2rem', position: 'sticky', top: '90px', boxShadow: 'var(--shadow-subtle)' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', textTransform: 'uppercase', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              Order Breakdown
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <span>Subtotal ({cartCount} items)</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{formatPrice(cartSubtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <span>Promo Discount ({coupon?.code})</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <span>White-Glove Courier Delivery</span>
                <span>{shippingFee === 0 ? <strong style={{ color: '#2E7D32' }}>FREE</strong> : formatPrice(shippingFee)}</span>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontFamily: 'var(--font-serif)', fontWeight: 600, color: 'var(--text-primary)' }}>
                <span>Estimated Total</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </div>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="coupon-box">
              <input
                type="text"
                placeholder="PROMO CODE (e.g. BLOOM10)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                className="coupon-input"
              />
              <button type="submit" className="coupon-btn">
                Apply
              </button>
            </form>

            {coupon && (
              <div className="applied-coupon-pill">
                <span>Code <strong>{coupon.code}</strong> Applied</span>
                <button type="button" onClick={removeCoupon} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>✕</button>
              </div>
            )}

            {couponError && (
              <div style={{ fontSize: '0.75rem', color: '#C0392B', marginBottom: '0.85rem' }}>
                {couponError}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.95rem', marginTop: '1rem' }}
              onClick={() => {
                navigate(user ? '/checkout' : '/account', user ? undefined : { state: { from: '/checkout' } });
              }}
            >
              <span>PROCEED TO SECURE CHECKOUT</span>
              <ArrowRight size={14} />
            </button>

            <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={14} color="var(--text-secondary)" /> Guaranteed 7-Day Freshness & Contactless Delivery
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
