import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const {
    formatPrice,
    addToCart,
    isInWishlist,
    toggleWishlist
  } = useApp();

  const isFavorited = isInWishlist(product.id);

  const handleBuyNow = () => {
    navigate('/checkout', { state: { buyNowItem: { ...product, quantity: 1 } } });
  };

  return (
    <article className="product-card">
      <div className="product-image-container">
        {/* Editorial Badge */}
        {product.badge && (
          <span className="card-badge">
            {product.badge}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          className={`card-wishlist-btn ${isFavorited ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={16}
            fill={isFavorited ? 'var(--text-secondary)' : 'none'}
            color={isFavorited ? 'var(--text-secondary)' : 'var(--text-primary)'}
          />
        </button>

        {/* Product image opens the full product details */}
        <Link
          to={`/product/${product.id}`}
          className="product-image-link"
          aria-label={`View ${product.name} details`}
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="product-img-primary"
            loading="lazy"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt={`${product.name} alternate angle`}
              className="product-img-secondary"
              loading="lazy"
            />
          )}
        </Link>

        {/* Quick Actions Hover Strip */}
        <div className="card-quick-actions">
          <button
            type="button"
            className="card-action-btn quick-buy"
            onClick={handleBuyNow}
            title="Buy Now"
            aria-label={`Buy ${product.name} now`}
          >
            <Zap size={14} /> <span className="card-action-label">Buy Now</span>
          </button>
          <button
            type="button"
            className="card-action-btn quick-cart"
            onClick={() => addToCart(product)}
            title="Add to Cart"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="product-details">
        <span className="product-category-tag">
          {product.flowerType || 'Seasonal Botanical'}
        </span>

        <h3 className="product-title">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>

        <div className="product-pricing">
          <span className="price-current">{formatPrice(product.price)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="price-original">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
      </div>
    </article>
  );
};
