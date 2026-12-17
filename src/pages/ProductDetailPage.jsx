import React, { useState } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { BRANCHES, detectBranchByPincode, isProductAvailableInBranch } from '../data/branches';
import {
  Heart,
  ShoppingBag,
  Star,
  ShieldCheck,
  Truck,
  Sparkles,
  Check,
  ChevronRight,
  Clock,
  Droplets,
  SunMedium
} from 'lucide-react';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products,
    formatPrice,
    addToCart,
    isInWishlist,
    toggleWishlist,
    categories,
    activeBranch,
    switchBranch
  } = useApp();

  const product = products.find(p => p.id === id);
  const isFavorited = isInWishlist(id);

  // Gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('stems'); // 'stems' | 'care' | 'delivery'

  // Pincode checker state
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);

  if (!product) return <Navigate to="/shop" replace />;

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (cleanPin.length === 6 && /^\d+$/.test(cleanPin)) {
      const detected = detectBranchByPincode(cleanPin);
      if (detected) {
        if (!isProductAvailableInBranch(product, detected)) {
          setPincodeStatus({ success: false, message: 'This arrangement is unavailable at the delivery branch for this PIN.' });
          return;
        }
        switchBranch(detected, { silent: true });
        const branchInfo = BRANCHES[detected];
        setPincodeStatus({
          success: true,
          message: `Same-Day Hand-Delivery from ${branchInfo.label} (cutoff ${branchInfo.sameDayCutoff}) available for PIN ${cleanPin}!`
        });
      } else {
        setPincodeStatus({
          success: true,
          message: `Scheduled Studio Delivery from ${activeBranch.label} available for PIN ${cleanPin}!`
        });
      }
    } else {
      setPincodeStatus({
        success: false,
        message: 'Please enter a valid 6-digit Indian delivery PIN code.'
      });
    }
  };

  const handleBuyNow = () => {
    navigate('/checkout', {
      state: {
        buyNowItem: {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.images[0],
          category: product.category
        }
      }
    });
  };

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Related products from the same category
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumbs */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            marginBottom: '2.5rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em'
          }}
          aria-label="Breadcrumbs"
        >
          <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
          <ChevronRight size={13} />
          <Link to="/shop" style={{ color: 'var(--text-muted)' }}>Shop</Link>
          <ChevronRight size={13} />
          <Link to={`/shop?category=${product.category}`} style={{ color: 'var(--text-muted)' }}>
            {categories.find((c) => c.slug === product.category)?.name || product.category}
          </Link>
          <ChevronRight size={13} />
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{product.name}</span>
        </nav>

        {/* Product Details Grid */}
        <div className="product-detail-grid">
          {/* Left: Gallery */}
          <div className="product-detail-gallery">
            <div className="gallery-main-view">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className="gallery-main-img"
              />
              {product.badge && (
                <span className="card-badge" style={{ top: '1rem', left: '1rem' }}>
                  {product.badge}
                </span>
              )}
            </div>

            {/* Thumbnail selector */}
            {product.images.length > 1 && (
              <div className="gallery-thumbnails-row">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`gallery-thumb-btn ${activeImageIndex === idx ? 'active' : ''}`}
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <img src={img} alt={`${product.name} angle ${idx + 1}`} className="gallery-thumb-img" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Actions */}
          <div className="product-detail-info">
            <span className="editorial-eyebrow" style={{ alignSelf: 'flex-start' }}>
              {product.flowerType} Atelier Curation
            </span>

            <h1 className="detail-product-title">{product.name}</h1>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.2rem' }}>
              <div style={{ display: 'flex', gap: '2px', color: 'var(--btn-bg)' }}>
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    fill={i < Math.floor(product.rating || 0) ? 'var(--btn-bg)' : 'none'}
                    color="var(--btn-bg)"
                  />
                ))}
              </div>
              <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{product.rating ?? 'Unrated'}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                ({product.reviewCount || 0} verified patron reviews)
              </span>
            </div>

            {/* Price */}
            <div className="detail-pricing-row">
              <span className="detail-current-price">{formatPrice(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="detail-original-price">{formatPrice(product.originalPrice)}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--btn-bg)', fontWeight: 600 }}>{discountPercent}% Off</span>
                </>
              )}
            </div>

            <p className="detail-description">
              {product.description}
            </p>

            {/* Pincode Delivery Check */}
            <div style={{ background: '#FFFFFF', border: '1px solid var(--border-color)', padding: '1.25rem', marginBottom: '2rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <Truck size={15} color="var(--btn-bg)" /> Check Same-Day Hand-Delivery ({activeBranch.label})
              </span>
              <form onSubmit={handlePincodeCheck} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder={`Enter 6-digit delivery PIN (e.g. ${activeBranch.samplePincode})`}
                  value={pincode}
                  maxLength={6}
                  onChange={(e) => setPincode(e.target.value)}
                  style={{ flex: 1, padding: '0.55rem 0.85rem', fontSize: '0.85rem' }}
                />
                <button type="submit" className="btn btn-outline" style={{ padding: '0.55rem 1.25rem', fontSize: '0.75rem' }}>
                  Verify
                </button>
              </form>
              {pincodeStatus && (
                <div
                  style={{ color: pincodeStatus.success ? '#2e7d32' : '#c0392b', fontSize: '0.8rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  {pincodeStatus.success ? <Check size={14} /> : null}
                  {pincodeStatus.message}
                </div>
              )}
            </div>

            {/* Quantity Selector & Add to Bag */}
            <div className="detail-actions-row">
              <div className="quantity-stepper">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </button>
                <span className="qty-value">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>

              <div className="detail-purchase-actions">
                <button
                  type="button"
                  className="btn btn-primary detail-add-btn"
                  onClick={() => addToCart(product, quantity)}
                >
                  <ShoppingBag size={15} /> Add to Cart • {formatPrice(product.price * quantity)}
                </button>
                <button
                  type="button"
                  className="btn btn-outline detail-buy-now-btn"
                  onClick={handleBuyNow}
                >
                  Buy Now
                </button>
              </div>

              <div className="detail-action-brand">
                <button
                  type="button"
                  className="detail-wishlist-toggle"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
                >
                  <Heart
                    size={18}
                    fill={isFavorited ? 'var(--btn-bg)' : 'none'}
                    color={isFavorited ? 'var(--btn-bg)' : 'var(--text-primary)'}
                  />
                </button>
              </div>
            </div>

            {/* Highlights Bar */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '1rem',
                padding: '1.25rem 0',
                borderTop: '1px solid var(--border-color)',
                borderBottom: '1px solid var(--border-color)',
                margin: '1.5rem 0',
                textAlign: 'center'
              }}
            >
              <div>
                <ShieldCheck size={20} color="var(--btn-bg)" style={{ margin: '0 auto 0.25rem auto' }} />
                <div style={{ fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-primary)', fontWeight: 600 }}>
                  7-Day Bloom Guarantee
                </div>
              </div>
              <div>
                <Truck size={20} color="var(--btn-bg)" style={{ margin: '0 auto 0.25rem auto' }} />
                <div style={{ fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-primary)', fontWeight: 600 }}>
                  Chilled Courier Transit
                </div>
              </div>
              <div>
                <Sparkles size={20} color="var(--btn-bg)" style={{ margin: '0 auto 0.25rem auto' }} />
                <div style={{ fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-primary)', fontWeight: 600 }}>
                  Hand-Tied Studio Art
                </div>
              </div>
            </div>

            {/* Tabbed details */}
            <div className="detail-tabs-nav">
              <button
                type="button"
                className={`detail-tab-btn ${activeTab === 'stems' ? 'active' : ''}`}
                onClick={() => setActiveTab('stems')}
              >
                Stem Breakdown
              </button>
              <button
                type="button"
                className={`detail-tab-btn ${activeTab === 'care' ? 'active' : ''}`}
                onClick={() => setActiveTab('care')}
              >
                Floral Care Protocol
              </button>
              <button
                type="button"
                className={`detail-tab-btn ${activeTab === 'delivery' ? 'active' : ''}`}
                onClick={() => setActiveTab('delivery')}
              >
                Delivery & Packaging
              </button>
            </div>

            <div className="detail-tab-content">
              {activeTab === 'stems' && (
                <ul>
                  {product.stemBreakdown?.map((stem, i) => (
                    <li key={i}>{stem}</li>
                  )) || (
                    <>
                      <li>18 Fresh Living Stems</li>
                      <li>Seasonal Foliage & Eucalyptus</li>
                      <li>Signature Swaraj Florist Silk Ribbon</li>
                    </>
                  )}
                </ul>
              )}

              {activeTab === 'care' && (
                <ul>
                  {product.careTips?.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  )) || (
                    <>
                      <li>Trim 2cm off stems diagonally under running water</li>
                      <li>Replenish fresh cool water every 48 hours</li>
                      <li>Display away from direct heating vents and drafts</li>
                    </>
                  )}
                </ul>
              )}

              {activeTab === 'delivery' && (
                <div>
                  <p style={{ margin: 0, lineHeight: 1.7 }}>
                    Each Swaraj Florist arrangement is dispatched in an insulated temperature-regulated carrying box with an organic hydration pouch protecting the stems. Hand-delivered by trained floral valets.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products Showcase */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '6rem' }}>
            <div className="section-header">
              <span className="editorial-eyebrow">Complementary Curations</span>
              <h2 className="section-title">YOU MAY ALSO ADORE</h2>
            </div>
            <div className="product-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
