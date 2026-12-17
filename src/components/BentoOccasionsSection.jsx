import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BentoOccasionsSection = () => {
  const { occasions } = useApp();

  return (
    <section className="occasions-editorial-section" id="occasions">
      <div className="container">
        <div className="occasions-header">
          <span className="editorial-eyebrow">Sentiments & Moments</span>
          <h2 className="occasions-main-heading">SHOP BY OCCASION</h2>
          <p className="occasions-sub-paragraph">
            From quiet intimate anniversaries to luminous celebrations, each bespoke curation
            harmonizes botanical textures to honor life's most meaningful chapters.
          </p>
        </div>

        <div className="occasions-asymmetric-grid">
          {occasions.map((occ, idx) => (
            <Link
              key={occ.id}
              to={`/shop?occasion=${occ.slug}`}
              className={`occasion-card occasion-card-${occ.id}`}
            >
              <div className="occasion-img-box">
                <img
                  src={occ.image}
                  alt={occ.name}
                  className="occasion-img"
                  loading="lazy"
                />
                <div className="occasion-scrim"></div>
              </div>

              <div className="occasion-content">
                <span className="occasion-number">0{idx + 1}</span>
                <span className="occasion-tagline">{occ.tagline}</span>
                <h3 className="occasion-title">
                  {occ.name}
                  <ArrowRight size={14} className="occasion-arrow" />
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
