import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import '../styles/top-category-bar.css';

export const TOP_FLOWER_CATEGORIES = [
  {
    id: 'wedding-flowers',
    name: 'Wedding Flowers',
    shortName: 'Wedding',
    image: '/images/flowers/wedding-flowers/bridal-lily-bouquet-1.jpg',
    badge: 'Ceremony'
  },
  {
    id: 'rose-bouquets',
    name: 'Rose Bouquets',
    shortName: 'Roses',
    image: '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg',
    badge: 'Popular'
  },
  {
    id: 'pink-flower-bouquets',
    name: 'Pink Bouquets',
    shortName: 'Pink Blooms',
    image: '/images/flowers/pink-flower-bouquets/pink-carnations-1.jpg',
    badge: 'Fresh'
  },
  {
    id: 'white-flower-bouquets',
    name: 'White Blooms',
    shortName: 'White Blooms',
    image: '/images/flowers/white-flower-bouquets/white-chrysanthemums-1.jpg',
    badge: 'Pure'
  },
  {
    id: 'mixed-flowers',
    name: 'Mixed Flowers',
    shortName: 'Mixed',
    image: '/images/flowers/mixed-flowers/orchid-phalaenopsis-1.jpg',
    badge: 'Exotic'
  },
  {
    id: 'flower-baskets',
    name: 'Flower Baskets',
    shortName: 'Baskets',
    image: '/images/flowers/flower-baskets/willow-flower-basket-1.jpg',
    badge: 'Woven'
  },
  {
    id: 'artificial-flowers',
    name: 'Artificial Flowers',
    shortName: 'Silk Blooms',
    image: '/images/flowers/artificial-flowers/silk-ivory-roses-1.jpg',
    badge: 'Forever'
  },
  {
    id: 'customized-bouquets',
    name: 'Customized Bouquets',
    shortName: 'Custom Atelier',
    image: '/images/flowers/customized-bouquets/bespoke-atelier-bouquet-1.jpg',
    badge: 'Atelier'
  }
];

export const TopCategoryBar = ({ activeCategory, onSelectCategory }) => {
  const scrollContainerRef = useRef(null);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -240 : 240;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleCategoryClick = (catId) => {
    if (onSelectCategory) {
      onSelectCategory(catId);
    }
    // Scroll smoothly to the bloom collection section
    const element = document.getElementById('bloom-collection');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="top-category-strip-section" aria-label="Floral Categories">
      <div className="top-category-strip-wrapper">
        {/* Left Scroll Button */}
        <button
          type="button"
          className="top-cat-scroll-btn left"
          onClick={() => scroll('left')}
          aria-label="Scroll categories left"
        >
          <ChevronLeft size={16} />
        </button>

        {/* Scrollable Horizontal Row of Circular Categories */}
        <div className="top-category-scroll-container" ref={scrollContainerRef}>
          {TOP_FLOWER_CATEGORIES.map((cat, index) => {
            const isActive = activeCategory === cat.id || (index === 0 && !activeCategory);
            return (
              <button
                key={cat.id}
                type="button"
                className={`top-category-item-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat.id)}
              >
                {/* Circular Image Container with Concentric Ring */}
                <div className="top-cat-circle-frame">
                  <div className="top-cat-image-inner">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="top-cat-img"
                      loading="eager"
                    />
                  </div>
                </div>

                {/* Category Text Label Below */}
                <span className="top-cat-label">
                  {cat.shortName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Scroll Button */}
        <button
          type="button"
          className="top-cat-scroll-btn right"
          onClick={() => scroll('right')}
          aria-label="Scroll categories right"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  );
};
