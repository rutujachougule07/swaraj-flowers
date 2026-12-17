import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Heart, MapPin, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRANCH_LIST } from '../data/branches';
import { AnnouncementBar } from './AnnouncementBar';

export function Navbar() {
  const { categories, cartCount, openCart, user, openAuthModal, selectedBranch, activeBranch,
    switchBranch, landingConfig } = useApp();
  const activeBranchName = landingConfig.branches?.[selectedBranch]?.locationName || activeBranch.name;
  const navigate = useNavigate();
  const location = useLocation();
  const header = useRef(null);
  const menuButton = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navCats = categories;
  const links = [
    ['/shop', landingConfig.navAllLabel || 'All'],
    ...navCats.map(c => ['/shop?category=' + c.slug, c.name]),
    ['/about', landingConfig.navAboutLabel || 'About'],
    ['/contact', landingConfig.navStoresLabel || 'Our stores']
  ];
  useEffect(() => {
    setOpen(false);
    setQuery(new URLSearchParams(location.search).get('search') || '');
  }, [location.key, selectedBranch]);
  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!header.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function search(event) {
    event.preventDefault();
    const term = query.trim();
    const category = categories.find(c => c.slug === term.toLowerCase() || c.name.toLowerCase() === term.toLowerCase());
    navigate(category ? '/shop?category=' + category.slug : term ? '/shop?search=' + encodeURIComponent(term) : '/shop');
    setOpen(false);
  }

  return (
    <>
      <AnnouncementBar />
      <header className="florist-header" ref={header}>
        <div className="florist-masthead">
        <button className="menu-toggle" ref={menuButton} aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open} aria-controls="flower-navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <div className="masthead-search">
          <form role="search" onSubmit={search}>
            <input type="search" placeholder={landingConfig.searchPlaceholder || 'Search flowers, gifts and occasions'} aria-label="Search flowers, gifts and occasions"
              value={query} onChange={event => setQuery(event.target.value)} />
            <button aria-label="Search"><Search size={20} /></button>
          </form>
        </div>
        <Link className="florist-brand" to="/">
          <img src={landingConfig.brandLogo || '/images/swaraj-logo.png'} alt={landingConfig.brandLogoAlt || "Swaraj Florist 'N' Flower Decorators"} style={{ height: '68px', width: 'auto', display: 'block' }} />
        </Link>
        <div className="masthead-actions">
          <label className="branch-picker">
            <MapPin size={18} /><span>{activeBranchName}</span><ChevronDown size={14} />
            <select aria-label="Select store" value={selectedBranch} onChange={e => switchBranch(e.target.value)}>
              {BRANCH_LIST.map(branch => (
                <option key={branch.id} value={branch.id}>
                  {landingConfig.branches?.[branch.id]?.locationName || branch.name}
                </option>
              ))}
            </select>
          </label>
          <button aria-label="Account" onClick={() => user ? navigate('/account') : openAuthModal('login')}><UserRound /></button>
          <Link aria-label="Wishlist" to="/wishlist"><Heart /></Link>
          <button className="bag-link" onClick={openCart} aria-label={'Shopping bag, ' + cartCount + ' items'}>
            <ShoppingBag />{cartCount > 0 && <b>{cartCount}</b>}
          </button>
        </div>
        </div>
        <nav id="flower-navigation" className={open ? 'flower-nav is-open' : 'flower-nav'} aria-label="Shop navigation">
          {links.map(([url, label]) => <Link key={url} to={url} onClick={() => setOpen(false)}
            aria-current={location.pathname + location.search === url ? 'page' : undefined}>{label}</Link>)}
        </nav>
      </header>
    </>
  );
}
