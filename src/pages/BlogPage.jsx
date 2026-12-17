import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Calendar, User, Tag } from 'lucide-react';

export const BlogPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');

  const articles = [
    {
      id: 1,
      title: "The Architecture of Blush & White Floral Stems",
      slug: "architecture-of-daisies",
      category: "botanical-guide",
      date: "November 24, 2026",
      readTime: "5 min read",
      author: "Master Florist Ananya",
      image: "/images/hero-flowers-pink.png",
      excerpt: "Why wild white meadow blooms with soft pink undertones bring unprecedented lightness to editorial interior spaces, and how to balance their radiating petals with natural foliage."
    },
    {
      id: 2,
      title: "Chrysanthemums: From Imperial Gardens to Modern Living",
      slug: "chrysanthemums-heritage",
      category: "floral-history",
      date: "November 18, 2026",
      readTime: "7 min read",
      author: "Julian Chen",
      image: "/images/polaroid-chrysanthemum-retina.jpg",
      excerpt: "Tracing the symbolic longevity and sculptural layered petal geometry of white chrysanthemums across centuries of botanical illustration."
    },
    {
      id: 3,
      title: "The Swaraj Florist 7-Day Longevity Protocol",
      slug: "longevity-protocol",
      category: "care-tips",
      date: "November 10, 2026",
      readTime: "4 min read",
      author: "Swaraj Florist Atelier",
      image: "/images/florist-arranging-main.jpg",
      excerpt: "Expert hydration techniques, diagonal stem cutting, and temperature management to keep your hand-tied bouquet vivid for over a week."
    },
    {
      id: 4,
      title: "Harmonizing Soft Pink & Muted Ivory in Luxury Floristry",
      slug: "blush-pink-palette",
      category: "editorial",
      date: "October 29, 2026",
      readTime: "6 min read",
      author: "Ananya Sharma",
      image: "/images/florist-studio-top.jpg",
      excerpt: "How a deliberate palette of soft pink petals, silver eucalyptus, and alabaster blossoms creates a calm sanctuary in contemporary homes."
    }
  ];

  const filtered = activeCategory === 'all'
    ? articles
    : articles.filter(a => a.category === activeCategory);

  return (
    <div className="blog-editorial-page" style={{ backgroundColor: 'var(--bg-section)', minHeight: '80vh', padding: '4rem 0 6rem 0' }}>
      <div className="container">
        {/* Page Header */}
        <div className="section-header">
          <span className="editorial-eyebrow">Botanical Chronicles</span>
          <h1 className="section-title">THE FLORAL JOURNAL</h1>
          <p className="section-subtitle">
            Reflections from our studio workbenches, botanical histories, care guides, and seasonal curations.
          </p>
        </div>

        {/* Filter Categories */}
        <div className="collection-tabs-bar" style={{ marginBottom: '3.5rem' }}>
          {[
            { id: 'all', label: 'All Articles' },
            { id: 'botanical-guide', label: 'Botanical Guides' },
            { id: 'floral-history', label: 'Floral History' },
            { id: 'care-tips', label: 'Care Protocols' },
            { id: 'editorial', label: 'Editorial Living' }
          ].map(tab => (
            <button
              key={tab.id}
              className={`collection-tab-btn ${activeCategory === tab.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '2.5rem',
        }}>
          {filtered.map(post => (
            <article
              key={post.id}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'var(--transition-smooth)'
              }}
            >
              <div style={{ width: '100%', height: '240px', overflow: 'hidden', backgroundColor: 'var(--bg-main)' }}>
                <img
                  src={post.image}
                  alt={post.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ padding: '1.8rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>

                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 400, lineHeight: 1.25, color: 'var(--text-primary)', textTransform: 'none', marginBottom: '0.8rem' }}>
                  {post.title}
                </h2>

                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem', flexGrow: 1 }}>
                  {post.excerpt}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    By {post.author}
                  </span>
                  <span className="btn-link" style={{ fontSize: '0.75rem', cursor: 'pointer' }}>
                    READ ESSAY <ArrowRight size={12} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
