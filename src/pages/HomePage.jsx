import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRANCH_LIST } from '../data/branches';
import { ProductCard } from '../components/ProductCard';

export const FIXED_FLORIST_FAVOURITES = [
  {
    id: 'fav-crimson-roses',
    name: 'Crimson Velvet Red Roses',
    category: 'anniversary',
    flowerType: 'Roses',
    price: 2499,
    originalPrice: 2899,
    badge: 'Bestseller',
    images: ['/images/flowers/rose-bouquets/red-velvet-roses-1.jpg'],
    inStock: true
  },
  {
    id: 'fav-blush-bridal',
    name: 'Blush Bridal Rose Bouquet',
    category: 'wedding',
    flowerType: 'Wedding Roses',
    price: 3299,
    originalPrice: 3799,
    badge: 'Signature',
    images: ['/images/flowers/rose-bouquets/blush-juliet-roses-1.jpg'],
    inStock: true
  },
  {
    id: 'fav-pink-peony',
    name: 'French Pink Peony Bouquet',
    category: 'birthday',
    flowerType: 'Peonies',
    price: 2799,
    originalPrice: 3199,
    badge: 'Popular',
    images: ['/images/flowers/customized-bouquets/pastel-ranunculus-wrap-1.jpg'],
    inStock: true
  },
  {
    id: 'fav-sunshine-basket',
    name: 'Sunshine Rose Willow Basket',
    category: 'for-someone-special',
    flowerType: 'Flower Basket',
    price: 2999,
    originalPrice: 3499,
    badge: 'New Arrival',
    images: ['/images/flowers/flower-baskets/sunshine-rose-basket-1.jpg'],
    inStock: true
  }
];

export function HomePage() {
  const { products, categories, landingConfig, selectedBranch, activeBranch, switchBranch } = useApp();
  const studio = landingConfig.branches?.[selectedBranch] || {};
  const activeBranchName = studio.locationName || activeBranch.name;
  const priority = product => product.id === studio.heroFeaturedProductId ? 2 : Number(product.badge === 'Bestseller');
  const featuredLimit = 4;
  const selectedFeatured = Array.isArray(studio.featuredProductIds)
    ? studio.featuredProductIds.map(id => products.find(product => product.id === id)).filter(Boolean)
    : [];
  const featured = (studio.featuredProductSelectionMode === 'manual'
    ? selectedFeatured
    : selectedFeatured.length
      ? selectedFeatured
      : products.filter(product => product.inStock !== false).sort((a, b) => priority(b) - priority(a))
  ).slice(0, featuredLimit);
  const fallbackChoiceLimit = Math.min(12, Math.max(1, Number(landingConfig.fallbackChoiceLimit) || 4));
  const fallbackChoices = (landingConfig.fallbackChoices || []).slice(0, fallbackChoiceLimit);
  const collections = (studio.collections || []).filter(item => item.image && item.title);

  return (
    <div className="flower-home">
      {landingConfig.showHero !== false && <section className="flower-campaign" aria-labelledby="campaign-title">
        <img className="campaign-photo" src={studio.heroImage || '/images/swaraj-blush-bouquet.jpg'}
          alt={studio.heroImageAlt || landingConfig.heroImageAlt || 'Fresh flowers from Swaraj Florist'} fetchPriority="high" />
        <div className="campaign-inner">
          <div className="campaign-copy">
            <span className="campaign-kicker">{studio.heroEyebrow || `Welcome to ${activeBranchName} Branch`}</span>
            <h1 id="campaign-title">{landingConfig.heroTitleLine1 ?? 'Say it with'} <em>{landingConfig.heroTitleAccent ?? 'flowers.'}</em></h1>
            <p>{studio.heroSubtitle ?? ''}</p>
            {(landingConfig.heroPrimaryBtnText ?? 'Shop flowers') && (
              <Link className="flower-cta" to={landingConfig.heroPrimaryBtnLink || '/shop'}>
                {landingConfig.heroPrimaryBtnText ?? 'Shop flowers'} <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </section>}

      {landingConfig.showMoments !== false && categories.length > 0 && (
        <section className="occasion-shelf home-width" id="occasions" aria-labelledby="occasion-title">
          <h2 id="occasion-title">{landingConfig.momentsTitle || 'Shop by occasion'}</h2>
          <nav aria-label="Shop by occasion">
            {categories.map(category => (
              <Link key={category.id} to={'/shop?category=' + category.slug}>
                <span><img src={category.image} alt="" /></span>
                {category.name}
              </Link>
            ))}
          </nav>
        </section>
      )}

      {landingConfig.showFeatured !== false && <section className="flower-selection" aria-labelledby="selection-title">
        <div className="home-width">
          <div className="shelf-title">
            <h2 id="selection-title">{landingConfig.featuredTitle || 'Florist Favourites'}</h2>
            <Link to={landingConfig.featuredLinkTo || '/shop'}>
              {landingConfig.featuredLinkText || 'Shop all'} <ArrowRight size={17} />
            </Link>
          </div>
          <div className="selection-grid">
            {[...featured, ...FIXED_FLORIST_FAVOURITES.filter((f) => !featured.some((p) => p.id === f.id))].slice(0, 4).map(product => (
              <ProductCard key={product.id} product={{ ...product, badge: '' }} />
            ))}
          </div>
        </div>
      </section>}

      {landingConfig.showCollections !== false && collections.length > 0 && (
        <section className="home-width flower-collections" aria-labelledby="collections-title">
          <span className="campaign-kicker">{landingConfig.collectionEyebrow}</span>
          <div className="shelf-title">
            <h2 id="collections-title">{landingConfig.collectionTitle} {landingConfig.collectionTitleAccent}</h2>
            {landingConfig.collectionLinkText && (
              <Link to={landingConfig.collectionLinkTo || '/shop'}>{landingConfig.collectionLinkText} <ArrowRight size={17} /></Link>
            )}
          </div>
          <div className="collection-photos">
            {collections.map(item => (
              <Link key={item.id || item.title + item.image} to={item.to || '/shop'}>
                <img src={item.image} alt="" loading="lazy" />
                <div className="collection-card-copy">
                  {item.tag && <small>{item.tag}</small>}
                  <strong>{item.title}</strong>
                  {item.subtitle && <p>{item.subtitle}</p>}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {landingConfig.showStory !== false && <section className="florist-story home-width">
        <img src={landingConfig.storyImage || '/images/studio-florist-hero.jpg'}
          alt={landingConfig.storyImageAlt || 'A florist gathering flowers by hand'} loading="lazy" />
        <div>
          <span className="campaign-kicker">{landingConfig.storyEyebrow}</span>
          <h2>{landingConfig.storyTitle}</h2>
          <p>{(landingConfig.storyDescription || '').replace('{branch}', activeBranchName)}</p>
          {landingConfig.heroSecondaryBtnText && (
            <Link className="flower-cta" to={landingConfig.heroSecondaryBtnLink || '/customize'}>
              {landingConfig.heroSecondaryBtnText} <ArrowRight size={17} />
            </Link>
          )}
          {landingConfig.storyLinkText && (
            <Link className="story-link" to={landingConfig.storyLinkTo || '/about'}>{landingConfig.storyLinkText}</Link>
          )}
        </div>
      </section>}

      {landingConfig.showBranchesBanner !== false && (
        <section className="home-width florist-locations" aria-labelledby="locations-title">
          <h2 id="locations-title">{landingConfig.locationsTitle}</h2>
          <div>
            {BRANCH_LIST.map(branch => {
              const details = landingConfig.branches?.[branch.id] || {};
              const locationName = details.locationName || branch.name;
              const specialtyNote = details.specialtyNote ?? branch.specialtyNote;
              const address = details.address ?? branch.address;
              const contactInfo = [
                details.contactName ?? branch.contactName,
                details.phone ?? branch.phone
              ].filter(Boolean).join(': ');
              const email = details.email ?? branch.email;
              const hours = details.hours ?? branch.hours;
              return (
                <article key={branch.id}>
                  <img
                    className="location-photo"
                    alt={details.locationImageAlt || ''}
                    loading="lazy"
                    src={details.locationImage || '/images/flowers/rose-bouquets/blush-garden-roses-1.jpg'}
                  />
                  <div className="location-info">
                    <h3>{locationName}</h3>
                    {specialtyNote && <p>{specialtyNote}</p>}
                    {address && <p><MapPin size={17} />{address}</p>}
                    {contactInfo && <p><Phone size={17} />{contactInfo}</p>}
                    {email && <p><Mail size={17} />{email}</p>}
                    {hours && <p><Clock size={17} />{hours}</p>}
                    <div className="location-actions">
                      {landingConfig.branchesCtaText && (
                        <Link to={landingConfig.branchesCtaLink || '/contact'}>
                          {landingConfig.branchesCtaText} <ArrowRight size={15} />
                        </Link>
                      )}
                      {branch.id !== selectedBranch && (
                        <button onClick={() => switchBranch(branch.id)}>
                          {(landingConfig.branchSwitchText || 'Shop in {branch}').replace('{branch}', locationName)}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
