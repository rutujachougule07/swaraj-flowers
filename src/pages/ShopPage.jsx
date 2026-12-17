import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BouquetChoices } from '../components/BouquetChoices';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../context/AppContext';
import { Filter, SlidersHorizontal, X, Sparkles, ArrowUpDown } from 'lucide-react';

import { budgetBands, recipients, suitsRecipient } from '../data/catalogMenu';

const legacyCollections = {
  'rose-bouquets': 'celebration-bouquets', 'pink-flower-bouquets': 'celebration-bouquets',
  'customized-bouquets': 'celebration-bouquets', 'white-flower-bouquets': 'event-table-flowers',
  'mixed-flowers': 'event-table-flowers', 'artificial-flowers': 'event-flowers',
  'wedding-flowers': 'wedding'
};

const matchesOccasion = (product, occasion) =>
  product.category === occasion ||
  (Array.isArray(product.occasions) && product.occasions.includes(occasion));

export const ShopPage = () => {
  const { products, categories, subcategories, occasions, formatPrice, activeBranch, switchBranch } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read URL queries
  const categoryParam = searchParams.get('category');
  const occasionParam = searchParams.get('occasion');
  const searchParam = searchParams.get('search');
  const branchParam = searchParams.get('branch');

  // Filter states
  const categorySlug = legacyCollections[categoryParam] || categoryParam;
  const selectedSub = subcategories.find(sub => sub.slug === categorySlug);
  const selectedMain = categories.find(cat => cat.slug === (selectedSub?.mainCategory || categorySlug));
  const selectedCategory = selectedSub?.slug || selectedMain?.slug || 'all';
  const requiresSangli = categorySlug === 'wedding' || occasionParam === 'wedding';
  const previousBranchRef = React.useRef(activeBranch.id);
  const [activeSubFilter, setActiveSubFilter] = React.useState('all');

  React.useEffect(() => {
    setActiveSubFilter('all');
  }, [selectedCategory]);

  const mainSubcategories = useMemo(() => {
    if (!selectedMain) return [];
    const subsMap = new Map();
    subcategories
      .filter(
        (sub) =>
          sub.mainCategory === selectedMain.id ||
          sub.mainCategory === selectedMain.slug ||
          sub.mainCategory === `${selectedMain.slug}-flowers`
      )
      .forEach((sub) => subsMap.set(sub.slug, sub));

    if (selectedMain.slug === 'event') {
      const eventSubs = [
        { id: 'haldi-decor', slug: 'haldi-decor', name: 'Haldi Decoration', image: '/images/events/haldi/haldi-1.jpg' },
        { id: 'birthday-decor', slug: 'birthday-decor', name: 'Birthday Decoration', image: '/images/events/birthday/birthday-1.jpg' },
        { id: 'car-decor', slug: 'car-decor', name: 'Car Decoration', image: '/images/events/car/car-1.jpg' }
      ];
      return eventSubs.map((es) => ({ ...(subsMap.get(es.slug) || {}), ...es }));
    }

    return Array.from(subsMap.values()).filter((sub) =>
      products.some((p) => p.category === selectedMain.slug && (p.collection || p.subcategory) === sub.slug)
    );
  }, [selectedMain, subcategories, products]);
  const selectedOccasion = occasions.some(occ => occ.slug === occasionParam) ? occasionParam : 'all';

  function setFilter(key, value) {
    setSearchParams(current => {
      const next = new URLSearchParams(current);
      if (value === 'all') next.delete(key);
      else next.set(key, value);
      return next;
    });
  }
  const setSelectedCategory = value => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete('category');
    else next.set('category', value);
    next.delete('type');
    setSearchParams(next);
  };
  const setSelectedOccasion = value => setFilter('occasion', value);
  const selectedFlowerType = searchParams.get('type') || 'all';
  const setSelectedFlowerType = value => setFilter('type', value);
  const budget = budgetBands.find(band => band.id === searchParams.get('budget'));
  const recipient = searchParams.get('recipient');
  const badge = searchParams.get('badge');
  const priceCeiling = Math.max(6000, ...products.map(product => product.price));

  const maxPrice = Number(searchParams.get('maxPrice')) || priceCeiling;
  const setMaxPrice = value => setFilter('maxPrice', value >= priceCeiling ? 'all' : String(value));
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const branchChanged = previousBranchRef.current !== activeBranch.id;
    previousBranchRef.current = activeBranch.id;

    if (requiresSangli && branchChanged && !activeBranch.hasWeddings) {
      navigate('/', { replace: true });
      return;
    }

    if (requiresSangli) switchBranch('sangli', { silent: true });
    else if (branchParam) switchBranch(branchParam, { silent: true });
    const next = new URLSearchParams(searchParams);
    next.delete('branch');
    if (!requiresSangli && !branchParam && categoryParam && selectedCategory === 'all') next.delete('category');
    if (!requiresSangli && !branchParam && occasionParam && selectedOccasion === 'all') next.delete('occasion');
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
  }, [activeBranch.id, activeBranch.hasWeddings, branchParam, categoryParam, categorySlug, navigate, occasionParam, requiresSangli, selectedCategory, selectedOccasion, searchParams, setSearchParams]);

  // Products matching search, branch, and selected category (used to scope occasions & bloom types)
  const categoryScopedProducts = useMemo(() => {
    return products.filter((product) => {
      if (searchParam) {
        const term = searchParam.toLowerCase();
        const matchName = product.name.toLowerCase().includes(term);
        const matchDesc = (product.description || '').toLowerCase().includes(term);
        const matchType = [product.flowerType, product.category, product.collection, ...(product.occasions || [])].join(' ').replace(/-/g, ' ').toLowerCase().includes(term);
        if (!matchName && !matchDesc && !matchType) return false;
      }
      if (
        selectedCategory !== 'all' &&
        product.category !== 'all' &&
        product.category !== selectedCategory &&
        product.collection !== selectedCategory
      ) {
        return false;
      }
      return true;
    });
  }, [products, searchParam, selectedCategory]);

  // Occasions visible in the sidebar (keeps newly added custom occasions even before flowers are assigned)
  const availableOccasions = useMemo(() => {
    if (selectedCategory === 'all') return occasions;
    return occasions.filter(
      (occ) =>
        occ.isCustomAdded ||
        !['birthday', 'anniversary', 'wedding', 'romantic-flowers', 'congratulations', 'special-gifts'].includes(occ.slug) ||
          categoryScopedProducts.some((p) => matchesOccasion(p, occ.slug))
    );
  }, [occasions, categoryScopedProducts, selectedCategory]);

  // Distinct flower types that actually have blooms for the active category + occasion
  const flowerTypes = useMemo(() => {
    const scoped =
      selectedOccasion === 'all'
        ? categoryScopedProducts
      : categoryScopedProducts.filter((product) => matchesOccasion(product, selectedOccasion));
    const types = new Set(scoped.map((p) => p.flowerType));
    return ['all', ...Array.from(types)];
  }, [categoryScopedProducts, selectedOccasion]);

  // Keep selected occasion & flower type valid when switching branch, category, or occasion
  useEffect(() => {
    if (
      selectedOccasion !== 'all' &&
      !availableOccasions.some((o) => o.slug === selectedOccasion)
    ) {
      setSelectedOccasion('all');
    }
  }, [availableOccasions, selectedOccasion, activeBranch.hasWeddings]);

  useEffect(() => {
    if (selectedFlowerType !== 'all' && !flowerTypes.includes(selectedFlowerType)) {
      setSelectedFlowerType('all');
    }
  }, [flowerTypes, selectedFlowerType]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return categoryScopedProducts
      .filter((product) => {
        if (!suitsRecipient(product, recipient) || (badge && product.badge !== badge)) return false;
        // Subcategory inline filter
        if (activeSubFilter !== 'all' && (product.collection || product.subcategory) !== activeSubFilter) {
          return false;
        }

        // Occasion filter
        if (selectedOccasion !== 'all' && !matchesOccasion(product, selectedOccasion)) return false;

        // Flower type filter
        if (selectedFlowerType !== 'all' && product.flowerType !== selectedFlowerType) {
          return false;
        }

        // Max price filter
        if (product.price > maxPrice || (budget && (product.price < budget.min || product.price > budget.max))) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return (b.badge === 'New Arrival' ? 1 : 0) - (a.badge === 'New Arrival' ? 1 : 0);
        return (b.badge === 'Bestseller' ? 1 : 0) - (a.badge === 'Bestseller' ? 1 : 0);
      });
  }, [categoryScopedProducts, activeSubFilter, selectedOccasion, selectedFlowerType, maxPrice, budget, recipient, badge, sortBy]);

  const clearAllFilters = () => {

    setSearchParams({});
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedOccasion !== 'all' ||
    selectedFlowerType !== 'all' ||
    maxPrice < priceCeiling ||
    Boolean(searchParam || budget || recipient || badge);

  return (
    <div className="shop-page">
      <div className="container">
        {/* Compact Breadcrumb & Header Row */}
        <div style={{ paddingTop: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Home</Link>
            <span>&rsaquo;</span>
            <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>
              {selectedOccasion !== 'all'
                ? (occasions.find(o => o.slug === selectedOccasion)?.name || 'Occasion') + (selectedOccasion === 'anniversary' ? ' flowers & chocolates' : ' flowers')
                : selectedSub?.name || (selectedMain ? selectedMain.name + ' Flowers' : 'Shop Flowers')}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.65rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                {selectedOccasion !== 'all'
                  ? (occasions.find(o => o.slug === selectedOccasion)?.name || 'Occasion') + (selectedOccasion === 'anniversary' ? ' flowers & chocolates' : ' flowers')
                  : selectedSub?.name || (selectedMain ? selectedMain.name + ' Flowers' : 'Shop Flowers')}
              </h1>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                ({filteredProducts.length} Products)
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 500 }}>
                Sort By:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="shop-sort-select"
              >
                <option value="featured">Featured Curations</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">New Arrivals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Layout: Full-Width Grid */}
        <div className="shop-layout">

          {/* Right Product Grid Area */}
          <main className="shop-main-content">
            {/* Controls Bar hidden since compact header has title, count & sort */}

            {selectedCategory === 'other-occasions' && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1.25rem' }}>
                {[
                  { slug: 'all', label: 'All Other Occasions' },
                  { slug: 'mothers-day', label: "Mother's Day" },
                  { slug: 'fathers-day', label: "Father's Day" },
                  { slug: 'teachers-day', label: "Teacher's Day" }
                ].map((sub) => (
                  <button
                    key={sub.slug}
                    type="button"
                    onClick={() => setActiveSubFilter(sub.slug)}
                    className={activeSubFilter === sub.slug ? 'btn btn-primary' : 'btn btn-outline'}
                    style={{ padding: '0.45rem 1.1rem', fontSize: '0.84rem', borderRadius: '999px' }}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            )}

            {/* Active Filters Pill Bar */}
            {hasActiveFilters && (
              <div className="active-filters-row">
                {selectedOccasion !== 'all' && (
                  <span className="active-filter-pill">
                    Occasion: {occasions.find((o) => o.slug === selectedOccasion)?.name}
                    <X size={13} style={{ cursor: 'pointer' }} onClick={() => setSelectedOccasion('all')} />
                  </span>
                )}
                {selectedFlowerType !== 'all' && (
                  <span className="active-filter-pill">
                    Bloom: {selectedFlowerType}
                    <X size={13} style={{ cursor: 'pointer' }} onClick={() => setSelectedFlowerType('all')} />
                  </span>
                )}
                {recipients[recipient] && <button className="active-filter-pill" onClick={() => setFilter('recipient', 'all')}>For {recipients[recipient]} <X size={13} /></button>}
                {badge && <button className="active-filter-pill" onClick={() => setFilter('badge', 'all')}>{badge} <X size={13} /></button>}
                {budget && (
                  <button className="active-filter-pill" onClick={() => setFilter('budget', 'all')} aria-label="Remove budget filter">
                    {budget.label} <X size={13} />
                  </button>
                )}
                {maxPrice < priceCeiling && (
                  <span className="active-filter-pill">
                    Under {formatPrice(maxPrice)}
                    <X size={13} style={{ cursor: 'pointer' }} onClick={() => setMaxPrice(priceCeiling)} />
                  </span>
                )}
                {searchParam && (
                  <span className="active-filter-pill">
                    Search: "{searchParam}"
                    <X size={13} style={{ cursor: 'pointer' }} onClick={() => setSearchParams({})} />
                  </span>
                )}
              </div>
            )}

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <section className="shop-alternatives">
                <h2>No matching arrangements</h2>
              </section>
            ) : (
              <div key={[activeBranch.id, selectedCategory, selectedOccasion].join('-')} className="product-grid shop-product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
