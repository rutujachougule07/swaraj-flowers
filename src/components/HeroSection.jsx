import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HeroSection = () => {
  const { products, addToCart } = useApp();

  // Featured hero product
  const featuredProduct = products.find((p) => p.id === 'sf-hero-chrys') || {
    id: 'sf-hero-chrys',
    name: 'Blush Chrysanthemum',
    price: 1999,
    priceFormatted: '₹1,999',
    image: '/images/polaroid-chrysanthemum-retina.jpg'
  };

  const handlePolaroidClick = () => {
    addToCart(featuredProduct);
  };

  return (
    <section className="hero-editorial-section" aria-label="Featured Flower Hero">
      {/* Centered Slow-Reveal Welcome Banner with Baby Pink Glow */}
      <div className="hero-welcome-banner">
        <p className="hero-welcome-eyebrow">Welcome to</p>
        <div className="hero-welcome-logo-wrap">
          <img
            src="/images/swaraj-logo.png"
            alt="Swaraj Florist N Flower Decorators"
            className="hero-welcome-logo"
          />
        </div>
        <h2 className="hero-welcome-brand">Swaraj Florist N Flower Decorators</h2>
        <p className="hero-welcome-tagline">
          <em>...where every emotion matters!</em>
        </p>
      </div>

      <div className="hero-canvas-container">
        {/* Left Section: Editorial Typography & Explore Action */}
        <div className="hero-left-col">
          <h1 className="hero-main-title">
            <span>DISCOVER NATURE'S</span>
            <span>HIDDEN BEAUTY.</span>
          </h1>

          <p className="hero-main-description">
            Beautifully handcrafted flowers for every emotion, celebration, and unforgettable moment.
          </p>

          <div className="hero-action-row">
            <Link to="/shop" className="hero-explore-btn">
              <span>EXPLORE COLLECTION</span>
              <ArrowRight size={14} className="hero-btn-arrow" />
            </Link>
          </div>
        </div>

        {/* Center Section: Transparent White & Soft Pink Flower Composition */}
        <div className="hero-center-col" aria-hidden="true">
          <div className="hero-flower-wrapper">
            <img
              src="/images/hero-flowers-pink.png"
              alt="Swaraj Florist living white and blush daisy blooms"
              className="hero-daisy-image"
              loading="eager"
            />
          </div>
        </div>

        {/* Right Section: Polaroid Featured Product Card */}
        <div className="hero-right-col">
          <div className="hero-polaroid-wrapper">
            {/* Overlapping Dusty Rose Circular Botanical Badge with Rotating Text */}
            <div className="polaroid-botanical-badge" title="Featured Product">
              <svg viewBox="0 0 100 100" className="badge-svg-rotate">
                <defs>
                  <path
                    id="badgeCirclePath"
                    d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                  />
                </defs>
                <text className="badge-curved-text">
                  <textPath
                    href="#badgeCirclePath"
                    startOffset="0%"
                    textLength="230"
                  >
                    • FEATURED PRODUCT OF THE DAY ✦
                  </textPath>
                </text>
              </svg>
              {/* Star in the center */}
              <div className="badge-center-star">✦</div>
            </div>

            {/* White Polaroid Card */}
            <div className="hero-polaroid-card">
              <div className="polaroid-photo-frame">
                <img
                  src={featuredProduct.image}
                  alt={featuredProduct.name}
                  className="polaroid-photo-img"
                />
                <button
                  type="button"
                  className="polaroid-quick-buy"
                  onClick={handlePolaroidClick}
                  title={`Add ${featuredProduct.name} to Cart`}
                >
                  <ShoppingBag size={14} /> Add to Cart
                </button>
              </div>

              <div className="polaroid-caption-area">
                <Link to={`/product/${featuredProduct.id}`} className="polaroid-item-name">
                  {featuredProduct.name}
                </Link>
                <div className="polaroid-pricing-line">
                  <span className="polaroid-price-inr">{featuredProduct.priceFormatted || '₹1,999'}</span>
                  <span className="polaroid-price-usd"> / $24.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
