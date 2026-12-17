import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const AboutEditorialSection = () => {
  return (
    <section className="about-editorial-section" id="about-story">
      <div className="about-editorial-container">
        {/* Left Column: Florist Photography Collage */}
        <div className="about-collage-col">
          <div className="florist-collage-grid">
            {/* Main Large Vertical Image */}
            <div className="collage-frame collage-frame-main">
              <img
                src="/images/florist-arranging-main.jpg"
                alt="Master florist attentively styling botanicals at Swaraj Florist atelier"
                className="collage-img"
              />
            </div>

            {/* Supporting Stack of 2 Images */}
            <div className="collage-supporting-stack">
              <div className="collage-frame collage-frame-top">
                <img
                  src="/images/florist-studio-top.jpg"
                  alt="Floral preparation workbench with fresh seasonal stems"
                  className="collage-img"
                />
              </div>
              <div className="collage-frame collage-frame-bottom">
                <img
                  src="/images/florist-studio-bottom.jpg"
                  alt="Fine botanical arrangement detail on natural linen table"
                  className="collage-img"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Typography */}
        <div className="about-narrative-col">
          <span className="editorial-eyebrow">Our Botanical Philosophy</span>
          <h2 className="about-main-heading">
            <span>WHEN ARRANGEMENT</span>
            <span>MEETS STORYTELLING.</span>
          </h2>

          <p className="about-body-paragraph">
            At Swaraj Florist, we believe every blossom carries a whisper of sentiment, every stem a deliberate stroke in an unfolding narrative.
            Rooted in mindful botanical artistry, we select only the most expressive seasonal blooms, pairing rare cultivars with intuitive compositions that elevate everyday moments into lasting memories.
          </p>

          <p className="about-body-paragraph secondary">
            Founded with passionate craftsmanship and an unwavering eye for floral architecture, our boutique atelier weaves delicate petals, natural greenery, and exquisite ribbons into living works of art.
          </p>

          <div className="about-action-wrap">
            <Link to="/about" className="about-story-link">
              <span>DISCOVER OUR STORY</span>
              <ArrowRight size={14} className="story-arrow" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
