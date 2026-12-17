import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, ShoppingBag, Sparkles, ArrowRight, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CartDrawer = () => {
  const {
    isCartOpen,
    closeCart,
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
    user,
  } = useApp();

  const [inputCoupon, setInputCoupon] = useState('');
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (inputCoupon.trim()) {
      applyCoupon(inputCoupon);
      setInputCoupon('');
    }
  };

  const handleGoToCheckout = () => {
    closeCart();
    navigate(user ? '/checkout' : '/account', user ? undefined : { state: { from: '/checkout' } });
  };

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  return (
    <>
      <div className="cart-drawer-backdrop" onClick={closeCart} />
      <div className="cart-drawer">
        {/* Header */}
        <div className="cart-drawer-header">
          <h3 className="cart-drawer-title">
            <ShoppingBag size={20} color="var(--accent-primary)" />
            Your Floral Bag ({cartCount})
          </h3>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart drawer"
          >
            <X size={22} />
          </button>
        </div>

        {/* Free Shipping Meter */}
        <div className="cart-free-shipping-bar">
          <div className="free-shipping-text">
            <Truck size={14} color="var(--accent-primary)" />
            {isEligibleForFreeShipping ? (
              <span style={{ color: '#2e7d32', fontWeight: 600 }}>
                🎉 Félicitations! You unlocked complimentary Express Delivery!
              </span>
            ) : (
              <span>
                Add <span style={{ fontWeight: 600 }}>{formatPrice(remainingForFreeShipping)}</span> more for Free Delivery
              </span>
            )}
          </div>
          <div className="free-shipping-track">
            <div
              className="free-shipping-progress"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="cart-drawer-items">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'var(--accent-primary-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.25rem auto',
                  color: 'var(--accent-primary)'
                }}
              >
                <ShoppingBag size={28} />
              </div>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: '0.5rem' }}>
                Your floral bag is empty
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.75rem' }}>
                Explore our signature blooms and hand-tied bouquets to fill your world with botanical beauty.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  closeCart();
                  navigate('/shop');
                }}
              >
                Explore Atelier Collections
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.cartKey} className="cart-item-row">
                <img src={item.image} alt={item.name} className="cart-item-img" />
                <div className="cart-item-info">
                  <span className="cart-item-name">{item.name}</span>
                  {item.customOptions && (
                    <span className="cart-item-options">
                      {item.customOptions.summary || 'Bespoke hand-tied customization'}
                    </span>
                  )}
                  <div className="cart-item-bottom">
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

                    <span className="cart-item-price">
                      {formatPrice(item.price * item.quantity)}
                    </span>

                    <button
                      type="button"
                      className="cart-item-delete-btn"
                      onClick={() => removeFromCart(item.cartKey)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Totals */}
        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            {/* Promo Code Input */}
            {coupon ? (
              <div className="applied-coupon-pill">
                <span>
                  <strong>{coupon.code}</strong> ({coupon.label})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  style={{ color: 'var(--accent-primary)', fontSize: '0.75rem', fontWeight: 600 }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="coupon-box">
                <input
                  type="text"
                  placeholder="Promo Code (try BLOOM10)"
                  value={inputCoupon}
                  onChange={(e) => setInputCoupon(e.target.value)}
                  className="coupon-input"
                />
                <button type="submit" className="coupon-btn">
                  Apply
                </button>
              </form>
            )}

            {couponError && (
              <div style={{ color: '#d32f2f', fontSize: '0.78rem', marginBottom: '0.5rem' }}>
                {couponError}
              </div>
            )}

            <div className="cart-summary-line">
              <span>Subtotal</span>
              <span>{formatPrice(cartSubtotal)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="cart-summary-line" style={{ color: '#2e7d32' }}>
                <span>Atelier Privilege Discount</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}

            <div className="cart-summary-line">
              <span>Hand Delivery</span>
              <span>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
            </div>

            <div className="cart-summary-line total">
              <span>Estimated Total</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.95rem' }}
                onClick={handleGoToCheckout}
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', padding: '0.75rem', fontSize: '0.82rem' }}
                onClick={() => {
                  closeCart();
                  navigate('/cart');
                }}
              >
                View Full Bag & Delivery Preferences
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
