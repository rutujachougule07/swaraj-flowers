import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  Droplets,
  Flower2,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Scissors,
  Sparkles,
  Truck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRANCH_LIST } from '../data/branches';

const processIcons = [Leaf, Droplets, Scissors, Truck];

const LEGACY_HD_MAP = {
  '/images/florist-arranging-main.jpg': '/images/studio-florist-hero.jpg',
  '/images/florist-studio-top.jpg': '/images/studio-workbench-hd.jpg',
  '/images/polaroid-chrysanthemum.jpg': '/images/flowers/white-flower-bouquets/white-chrysanthemums-1.jpg',
  '/images/florist-studio-bottom.jpg': '/images/flowers/customized-bouquets/pastel-ranunculus-wrap-1.jpg'
};

function resolveHdImage(src, fallback) {
  if (!src) return fallback;
  return LEGACY_HD_MAP[src] || src;
}

export function AboutPage() {
  const { selectedBranch, switchBranch, formatPrice, aboutConfig } = useApp();
  const [activePillarId, setActivePillarId] = useState('philosophy');
  const navigate = useNavigate();

  const pillars = aboutConfig?.pillars || [];
  const stats = aboutConfig?.stats || [];
  const processSteps = aboutConfig?.processSteps || [];
  const activePillar = pillars.find((item) => item.id === activePillarId) || pillars[0];

  const handleExploreBranch = (branchId) => {
    switchBranch(branchId);
    navigate('/shop');
  };

  return (
    <div className="studio-about">
      {/* Split Editorial Hero */}
      <section className="studio-about-hero">
        <div className="studio-about-hero-copy">
          <div className="studio-label">
            <i /> {aboutConfig?.heroEyebrow}
          </div>
          <h1>
            {aboutConfig?.heroTitleLine1}
            <br />
            {aboutConfig?.heroTitleLine2} <em>{aboutConfig?.heroTitleAccent}</em>
          </h1>
          <p>{aboutConfig?.heroDescription}</p>
          <div className="studio-actions">
            <Link className="studio-button" to="/shop">
              {aboutConfig?.heroPrimaryBtnText}
            </Link>
            <Link className="studio-underlink" to="/customize">
              {aboutConfig?.heroSecondaryBtnText}
            </Link>
          </div>
        </div>

        <div className="studio-about-hero-visual">
          <div className="studio-about-showcase">
            <div className="studio-about-seal">
              <Sparkles size={13} aria-hidden="true" />
              <span>{aboutConfig?.heroCaptionBadge || 'Goa & Sangli Atelier'}</span>
            </div>

            <div className="studio-about-capsule">
              <img
                src={resolveHdImage(aboutConfig?.heroImage, '/images/studio-florist-hero.jpg')}
                alt="Florist tying blush garden roses, white ranunculus, and eucalyptus in natural linen"
              />
            </div>

            <figure className="studio-about-inset-card">
              <div className="studio-about-inset-img">
                <img
                  src={resolveHdImage(aboutConfig?.collageImg1, '/images/studio-workbench-hd.jpg')}
                  alt="Morning floral workbench with ceramic vases, brass shears, and fresh peonies"
                />
              </div>
              <figcaption>
                <small>{aboutConfig?.heroCaptionTag || 'MORNING ATELIER · 6:00 AM'}</small>
                <span>{aboutConfig?.heroCaptionTitle || 'Hand-tied daily in Goa & Sangli'}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Heritage Metrics Strip */}
      <section className="studio-about-stats" aria-label="Studio highlights">
        {stats.map((stat, idx) => (
          <div key={idx} className="studio-about-stat-card">
            <span className="studio-about-stat-value">{stat.value}</span>
            <strong>{stat.label}</strong>
            <p>{stat.detail}</p>
          </div>
        ))}
      </section>

      {/* Interactive Creed & Studio Collage */}
      <section className="studio-about-creed" aria-labelledby="creed-heading">
        <div className="studio-about-collage">
          <div className="studio-about-collage-top">
            <div className="studio-story-frame is-tall">
              <img
                src={resolveHdImage(aboutConfig?.collageImg1, '/images/studio-workbench-hd.jpg')}
                alt="Fresh seasonal stems prepared on the Swaraj Florist workbench"
                loading="lazy"
              />
            </div>
            <div className="studio-story-frame">
              <img
                src={resolveHdImage(aboutConfig?.collageImg2, '/images/flowers/white-flower-bouquets/white-chrysanthemums-1.jpg')}
                alt="Close-up white chrysanthemum botanical study"
                loading="lazy"
              />
            </div>
          </div>
          <div className="studio-story-frame is-wide">
            <img
              src={resolveHdImage(aboutConfig?.collageImg3, '/images/flowers/customized-bouquets/pastel-ranunculus-wrap-1.jpg')}
              alt="Finished bespoke bouquet wrapped in natural linen"
              loading="lazy"
            />
          </div>
        </div>

        {activePillar && (
          <div className="studio-about-creed-copy">
            <span className="studio-label">
              <i /> OUR CREED · {activePillar.eyebrow?.toUpperCase()}
            </span>
            <h2 id="creed-heading">
              {aboutConfig?.creedTitle} <em>{aboutConfig?.creedTitleAccent}</em>
            </h2>

            <div className="studio-tabs" role="tablist" aria-label="Swaraj Florist studio pillars">
              {pillars.map((pillar) => (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={activePillar.id === pillar.id}
                  aria-pressed={activePillar.id === pillar.id}
                  onClick={() => setActivePillarId(pillar.id)}
                >
                  {pillar.tab}
                </button>
              ))}
            </div>

            <div className="studio-about-creed-panel" role="tabpanel">
              <h3>{activePillar.heading}</h3>
              {activePillar.paragraph1 && <p>{activePillar.paragraph1}</p>}
              {activePillar.paragraph2 && <p className="is-muted">{activePillar.paragraph2}</p>}
              {activePillar.quote && (
                <blockquote className="studio-about-quote">
                  <HeartHandshake size={18} aria-hidden="true" />
                  <span>&ldquo;{activePillar.quote}&rdquo;</span>
                </blockquote>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 4-Step Craftsmanship */}
      <section className="studio-about-process" aria-labelledby="process-heading">
        <div className="studio-heading">
          <div>
            <span className="studio-label">
              <i /> {aboutConfig?.processEyebrow}
            </span>
            <h2 id="process-heading">
              {aboutConfig?.processTitle} <em>{aboutConfig?.processTitleAccent}</em>
            </h2>
          </div>
          <Link className="studio-explore-all" to="/shop">
            <span>{aboutConfig?.processLinkText}</span>
            <ArrowUpRight size={17} strokeWidth={1.75} />
          </Link>
        </div>

        <div className="studio-about-process-grid">
          {processSteps.map((item, idx) => {
            const Icon = processIcons[idx % processIcons.length];
            return (
              <article key={item.step || idx} className="studio-about-process-card">
                <div className="studio-about-process-top">
                  <span className="studio-about-step">{item.step}</span>
                  <span className="studio-about-icon">
                    <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Goa & Sangli Studios */}
      <section className="studio-about-branches" aria-labelledby="studios-heading">
        <div className="studio-heading">
          <div>
            <span className="studio-label">
              <i /> {aboutConfig?.branchesEyebrow}
            </span>
            <h2 id="studios-heading">
              {aboutConfig?.branchesTitle} <em>{aboutConfig?.branchesTitleAccent}</em>
            </h2>
          </div>
        </div>

        <div className="studio-about-branch-grid">
          {BRANCH_LIST.map((branch) => {
            const isSelected = selectedBranch === branch.id;
            return (
              <div
                key={branch.id}
                className={`studio-about-branch-card ${isSelected ? 'is-active' : ''}`}
              >
                <div className="studio-about-branch-head">
                  <div>
                    <span className="studio-about-branch-city">
                      <MapPin size={14} aria-hidden="true" /> {branch.city}, {branch.state}
                    </span>
                    <h3>{branch.label}</h3>
                  </div>
                  {isSelected && <span className="studio-about-active-pill">Active studio</span>}
                </div>

                <p className="studio-about-branch-address">{branch.address}</p>

                <div className="studio-about-branch-meta">
                  <span>
                    <Clock size={14} aria-hidden="true" /> Daily {branch.hours}
                  </span>
                  {branch.phone && (
                    <span>
                      <Phone size={14} aria-hidden="true" /> {branch.contactName}: {branch.phone}
                    </span>
                  )}
                  {branch.email && (
                    <span>
                      <Mail size={14} aria-hidden="true" /> {branch.email}
                    </span>
                  )}
                  <span>
                    <Truck size={14} aria-hidden="true" /> Same-day cutoff {branch.sameDayCutoff}
                  </span>
                  <span>
                    <Sparkles size={14} aria-hidden="true" /> Free delivery over{' '}
                    {formatPrice(branch.freeShippingThreshold)}
                  </span>
                </div>

                <div className="studio-about-branch-actions">
                  <button
                    type="button"
                    className="studio-button"
                    onClick={() => handleExploreBranch(branch.id)}
                  >
                    Shop {branch.name} blooms
                  </button>
                  <Link className="studio-underlink" to={`/contact?branch=${branch.name}`}>
                    Book consultation
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Invitation Banner */}
      <section className="studio-branches">
        <div>
          <span className="studio-label">
            <Flower2 size={15} /> {aboutConfig?.ctaEyebrow}
          </span>
          <h2>
            {aboutConfig?.ctaTitle} <em>{aboutConfig?.ctaTitleAccent}</em>
          </h2>
        </div>
        <div className="studio-actions" style={{ marginTop: 0 }}>
          <Link className="studio-button" to="/customize">
            Build a bouquet
          </Link>
          <Link className="studio-underlink" to="/contact" style={{ color: 'var(--forest)' }}>
            Contact concierge
          </Link>
        </div>
        <Flower2 className="branch-flower" size={104} strokeWidth={0.6} aria-hidden="true" />
      </section>
    </div>
  );
}
