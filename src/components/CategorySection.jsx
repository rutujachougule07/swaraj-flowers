import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight, Flower2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CategorySection = ({ onSelectCategory }) => {
  const { categories } = useApp();
  const scrollRef = useRef(null);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="glassy-categories-section" id="botanical-categories" aria-label="Botanical Categories">
      {/* Soft Ambient Glow Orbs in Background */}
      <div className="glass-ambient-orb orb-1" aria-hidden="true" />
      <div className="glass-ambient-orb orb-2" aria-hidden="true" />
      <div className="glass-ambient-orb orb-3" aria-hidden="true" />

      <div className="container">
        {/* Section Header */}
        <div className="glassy-section-header">
          <div>
            <span className="editorial-eyebrow">
              <Sparkles size={13} style={{ display: 'inline', marginRight: '5px' }} />
              Haute Botanica • Curated by Variety
            </span>
            <h2 className="glassy-section-title">
              EXPLORE FLORAL CATEGORIES
            </h2>
            <p className="glassy-section-subtitle">
              From majestic long-stem roses to blushing meadow bouquets and bespoke commissions, discover living floral architecture.
            </p>
          </div>

          {/* Slider Arrow Controls for Category Track */}
          <div className="category-scroll-arrows">
            <button
              type="button"
              className="cat-arrow-btn"
              onClick={() => handleScroll('left')}
              aria-label="Scroll categories left"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="cat-arrow-btn"
              onClick={() => handleScroll('right')}
              aria-label="Scroll categories right"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Glassmorphic Cards Track */}
        <div className="glassy-category-track" ref={scrollRef}>
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              to={cat.id === 'customized-bouquets' ? '/customize' : `/shop?category=${cat.slug}`}
              className="glassy-cat-card"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              {/* Glass Card Header Tag */}
              <div className="glassy-card-glass-badge">
                <span className="glassy-badge-dot" />
                <span>{cat.itemCount} Curations</span>
              </div>

              {/* Realistic Flower Image Box */}
              <div className="glassy-card-img-wrap">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="glassy-card-img"
                  loading="lazy"
                />
                <div className="glassy-img-glare" />
                <span className="glassy-flower-type-pill">
                  {cat.flowerType}
                </span>
              </div>

              {/* Card Bottom Content */}
              <div className="glassy-card-body">
                <div className="glassy-card-number">0{idx + 1}</div>
                <h3 className="glassy-card-name">
                  {cat.name}
                </h3>
                <p className="glassy-card-desc">
                  {cat.subtitle || cat.description}
                </p>

                <div className="glassy-card-footer">
                  <span className="glassy-explore-link">
                    Explore Stems
                  </span>
                  <div className="glassy-arrow-circle">
                    <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom Quick Jump Action */}
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/shop" className="btn btn-outline" style={{ padding: '0.85rem 2.2rem' }}>
            <span>VIEW ALL 8 BOTANICAL CATEGORIES</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};
