import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  ArrowRight,
  Truck,
  ShieldCheck,
  Sparkles,
  Mail
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRANCH_LIST } from '../data/branches';

export function Footer() {
  const { showToast, addSubscriber, categories, activeBranch } = useApp();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    addSubscriber(email);
    showToast('Welcome to the Swaraj Florist journal & seasonal stem dispatches.');
    setEmail('');
  };

  const year = new Date().getFullYear();

  return (
    <footer className="studio-footer" aria-label="Site footer">
      <div className="studio-footer-inner">
        {/* Top Brand & Newsletter Band */}
        <div className="studio-footer-top">
          <div className="studio-footer-brand-block">
            <Link to="/" className="studio-footer-logo" aria-label="Swaraj Florist 'N' Flower Decorators Home">
              <img
                src="/images/swaraj-logo.png"
                alt="Swaraj Florist 'N' Flower Decorators"
                className="studio-footer-logo-img"
              />
            </Link>
            <p className="studio-footer-tagline">
              Hand-tied roses, lilies &amp; seasonal stems crafted daily across Goa &amp; Sangli.
            </p>
          </div>

          <form className="studio-footer-newsletter" onSubmit={handleSubscribe}>
            <label htmlFor="footer-newsletter-email" className="studio-footer-newsletter-label">
              Seasonal harvest notes &amp; studio previews
            </label>
            <div className="studio-footer-newsletter-row">
              <div className="studio-footer-input-wrap">
                <Mail size={14} aria-hidden="true" />
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for seasonal flower updates"
                />
              </div>
              <button type="submit" className="studio-footer-sub-btn">
                Subscribe <ArrowRight size={14} />
              </button>
            </div>
          </form>
        </div>

        {/* Main 4-Column Compact Navigation & Studios Grid */}
        <div className="studio-footer-grid">
          <div className="studio-footer-col">
            <h4>Flower Collections</h4>
            <nav aria-label="Flower collections">
              <Link to="/shop">Shop all flowers</Link>
              {categories.map(category => (
                <Link key={category.slug} to={'/shop?category=' + category.slug}>{category.name}</Link>
              ))}
              <Link to="/shop?category=chocolate-teddy-bouquets">Flowers &amp; chocolates</Link>
            </nav>
          </div>

          <div className="studio-footer-col">
            <h4>Shop by Occasion</h4>
            <nav aria-label="Shop by occasion">
              <Link to="/shop?category=birthday">Birthday blooms</Link>
              <Link to="/shop?category=anniversary">Anniversary &amp; Chocolates</Link>
              {activeBranch.hasWeddings && <Link to="/shop?category=wedding">Bridal &amp; wedding</Link>}
              <Link to="/shop?occasion=congratulations">Congratulations</Link>
              <Link to="/customize">Build a custom bouquet</Link>
            </nav>
          </div>

          <div className="studio-footer-col studio-footer-branches">
            <h4>Visit Our Two Stores</h4>
            <div className="studio-branch-list">
              {BRANCH_LIST.map(branch => (
                <Link key={branch.id} to={`/contact?branch=${branch.name}`} className="studio-branch-card">
                  <MapPin size={14} aria-hidden="true" />
                  <div>
                    <strong>{branch.name} Studio</strong>
                    <span>{branch.address}</span>
                    <span>{branch.contactName}: {branch.phone}</span>
                    <span>{branch.email}</span>
                    <span>Daily {branch.hours}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Assurance & Copyright Row */}
        <div className="studio-footer-bottom">
          <div>
            <p className="studio-footer-copy">
              &copy; {year} Swaraj Florist Studio · Goa &amp; Sangli. All rights reserved.
            </p>
            <p style={{ marginTop: '0.3rem', fontSize: '0.76rem', color: '#444444', fontWeight: 500 }}>
              Developed by Infoyashonand Technology Pvt. Ltd., Sangli
            </p>
          </div>
          <div className="studio-footer-promises">
            <span><Sparkles size={14} aria-hidden="true" /> 100% Fresh Living Blooms</span>
            <span><ShieldCheck size={14} aria-hidden="true" /> 7-Day Vase Guarantee</span>
            <span><Truck size={14} aria-hidden="true" /> Hydration-Packed Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
