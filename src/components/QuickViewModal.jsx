import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Star, ShoppingBag, Heart, ShieldCheck, Sparkles, Check, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const QuickViewModal = () => {
  const {
    quickViewProduct,
    closeQuickView,
    formatPrice,
    addToCart,
    isInWishlist,
    toggleWishlist
  } = useApp();

  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const isFavorited = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    closeQuickView();
  };

  const handleBuyNow = () => {
    closeQuickView();
    navigate('/checkout', { state: { buyNowItem: { ...product, quantity } } });
  };

  return (
    <div className="modal-overlay" onClick={closeQuickView}>
      <div
        className="quickview-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button
          className="quickview-close-btn"
          onClick={closeQuickView}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {/* Gallery */}
        <div className="quickview-gallery">
          <img
            src={product.images[activeImageIndex] || product.images[0]}
            alt={product.name}
          />
          {product.images.length > 1 && (
            <div
              style={{
                position: 'absolute',
                bottom: '1rem',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '0.5rem',
                background: 'rgba(255,255,255,0.8)',
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                backdropFilter: 'blur(4px)'
              }}
            >
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: activeImageIndex === idx ? 'var(--accent-primary)' : '#ccc'
                  }}
                  aria-label={`View image ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="quickview-details">
          <span className="editorial-badge" style={{ alignSelf: 'flex-start', marginBottom: '0.75rem' }}>
            {product.badge || 'Haute Floristry Selection'}
          </span>

          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>
            {product.name}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '2px', color: 'var(--accent-gold)' }}>
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  fill={i < Math.floor(product.rating) ? 'var(--accent-gold)' : 'none'}
                  color="var(--accent-gold)"
                />
              ))}
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{product.rating}</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              ({product.reviewCount} connoisseur reviews)
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-main)' }}>
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span style={{ fontSize: '1rem', color: 'var(--text-light)', textDecoration: 'line-through' }}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            {product.shortDescription || product.description}
          </p>

          {/* Stem composition bullets */}
          {product.stemBreakdown && (
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: 'var(--accent-gold)', display: 'block', marginBottom: '0.5rem' }}>
                Botanical Composition
              </span>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {product.stemBreakdown.map((stem, i) => (
                  <li key={i} style={{ fontSize: '0.85rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Check size={14} color="var(--accent-primary)" /> {stem}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quantity and Actions */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                background: '#fff'
              }}
            >
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={{ padding: '0.65rem 1rem', fontSize: '1rem' }}
              >
                -
              </button>
              <span style={{ padding: '0.65rem 0.85rem', fontSize: '0.9rem', fontWeight: 600 }}>
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                style={{ padding: '0.65rem 1rem', fontSize: '1rem' }}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1, background: '#8b2d4a', color: '#fff', borderColor: '#8b2d4a' }}
              onClick={handleBuyNow}
            >
              <Zap size={16} /> Buy Now • {formatPrice(product.price * quantity)}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => toggleWishlist(product.id)}
              title="Add to Wishlist"
              style={{ padding: '0.85rem' }}
            >
              <Heart
                size={18}
                fill={isFavorited ? 'var(--accent-primary)' : 'none'}
                color={isFavorited ? 'var(--accent-primary)' : 'currentColor'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
