import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Award, Gem, Flower2, HeartHandshake } from 'lucide-react';

export const SpecialCollectionSection = () => {
  const collections = [
    {
      badge: "Haute Floristry",
      tagline: "Grand Hand-Tied Blooms",
      title: "Signature Bouquets",
      desc: "Our most celebrated Parisian spiraled bouquets composed of French peonies, garden roses, and fragrant silver eucalyptus.",
      image: "/images/flowers/rose-bouquets/red-velvet-roses-1.jpg",
      link: "/shop?category=rose-bouquets"
    },
    {
      badge: "Couture Presentation",
      tagline: "Everlasting & Silk Creations",
      title: "Silk & Sculptural Stems",
      desc: "Handcrafted silk cream roses, blush hydrangeas, and curated Phalaenopsis orchids for enduring elegance.",
      image: "/images/flowers/artificial-flowers/silk-ivory-roses-1.jpg",
      link: "/shop?category=artificial-flowers"
    },
    {
      badge: "Hand-Woven Artistry",
      tagline: "English Countryside Blooms",
      title: "Fresh Flower Baskets",
      desc: "Artisanal woven willow hampers overflowing with freshly harvested lilies, fragrant roses, and country garden greenery.",
      image: "/images/flowers/flower-baskets/willow-flower-basket-1.jpg",
      link: "/shop?category=flower-baskets"
    },
    {
      badge: "Private Commissions",
      tagline: "Royal Galas & Receptions",
      title: "Wedding & Events Concierge",
      desc: "Comprehensive floral design for high-profile weddings, private estate soirees, and corporate galas with head florist consultations.",
      image: "/images/flowers/wedding-flowers/bridal-lily-bouquet-1.jpg",
      link: "/shop?category=wedding-flowers"
    }
  ];

  return (
    <section className="special-collection-section">
      <div className="container">
        <div className="section-header">
          <span className="editorial-badge">
            <Gem size={13} /> The Atelier Anthology
          </span>
          <h2 className="section-title">Special Curations & Editorial Collections</h2>
          <p className="section-subtitle">
            Distinctive botanical expressions tailored for unforgettable luxury gifting, bespoke celebrations, and enduring spaces.
          </p>
        </div>

        <div className="special-collection-grid">
          {collections.map((item, idx) => (
            <Link key={idx} to={item.link} className="special-collection-card">
              <div className="special-collection-img-box">
                <img
                  src={item.image}
                  alt={item.title}
                  className="special-collection-img"
                  loading="lazy"
                />
                <span className="special-collection-badge">{item.badge}</span>
              </div>

              <div className="special-collection-body">
                <span className="special-collection-tagline">{item.tagline}</span>
                <h3 className="special-collection-title">{item.title}</h3>
                <p className="special-collection-desc">{item.desc}</p>
                <span className="special-collection-link">
                  Explore Collection <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
