import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { Heart, ArrowRight } from 'lucide-react';

export const WishlistPage = () => {
  const { wishlist, products } = useApp();

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="section" style={{ backgroundColor: 'var(--bg-section)', minHeight: '80vh', padding: '4rem 0 6rem 0' }}>
      <div className="container">
        <button
          type="button"
          onClick={() => window.history.back()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '999px', padding: '0.4rem 0.95rem', fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)', cursor: 'pointer', marginBottom: '1rem' }}
        >
          ← Back
        </button>
        <div className="section-header">
          <span className="editorial-eyebrow">Personal Sanctuary</span>
          <h1 className="section-title">YOUR CURATED WISHLIST</h1>
          <p className="section-subtitle">
            A quiet archive for hand-tied blooms and botanical sculptures that have captured your heart.
          </p>
        </div>

        {wishlistProducts.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 2rem',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              maxWidth: '560px',
              margin: '0 auto',
              boxShadow: 'var(--shadow-subtle)'
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'var(--bg-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto',
                color: 'var(--text-secondary)'
              }}
            >
              <Heart size={28} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
              Your Wishlist is Empty
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: 1.6 }}>
              Tap the heart icon on any floral design to save your favorite stems for upcoming milestones.
            </p>
            <Link to="/shop" className="btn btn-primary">
              <span>EXPLORE THE BLOOM COLLECTION</span> <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
