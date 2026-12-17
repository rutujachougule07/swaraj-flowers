import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  LayoutTemplate,
  BookOpen,
  FolderPlus,
  Flower2,
  ShoppingBag,
  MessageSquare,
  Tag,
  Plus,
  Pencil,
  Trash2,
  Mail,
  Phone,
  LogOut,
  ExternalLink,
  RotateCcw,
  Save,
  MapPin,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  TrendingUp,
  Package,
  Users,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FIXED_FLORIST_FAVOURITES } from './HomePage';
import { AdminLogin } from '../components/AdminLogin';
import { AdminImageDropzone } from '../components/AdminImageDropzone';
import { BRANCHES } from '../data/branches';

const PRESET_IMAGES = [
  { label: 'Swaraj Blush Hero', url: '/images/swaraj-blush-bouquet.jpg' },
  { label: 'Florist Studio Story', url: '/images/studio-florist-hero.jpg' },
  { label: 'Swaraj Florist Logo', url: '/images/swaraj-logo.png' },
  { label: 'Crimson Velvet Roses', url: '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg' },
  { label: 'Blush Juliet Roses', url: '/images/flowers/rose-bouquets/blush-juliet-roses-1.jpg' },
  { label: 'Blush Garden Roses', url: '/images/flowers/rose-bouquets/blush-garden-roses-1.jpg' },
  { label: 'White Avalanche Roses', url: '/images/flowers/rose-bouquets/white-avalanche-roses-1.jpg' },
  { label: 'Pink Carnations', url: '/images/flowers/pink-flower-bouquets/pink-carnations-1.jpg' },
  { label: 'Pink Double Tulips', url: '/images/flowers/pink-flower-bouquets/pink-double-tulips-1.jpg' },
  { label: 'Pink Peony', url: '/images/flowers/pink-flower-bouquets/the-pink-peony-1.jpg' },
  { label: 'White Chrysanthemums', url: '/images/flowers/white-flower-bouquets/white-chrysanthemums-1.jpg' },
  { label: 'White Daisies', url: '/images/flowers/white-flower-bouquets/white-daisies-1.jpg' },
  { label: 'Orchid Phalaenopsis', url: '/images/flowers/mixed-flowers/orchid-phalaenopsis-1.jpg' },
  { label: 'Sunset Rose & Tulip Mix', url: '/images/flowers/mixed-flowers/sunset-rose-tulip-mix-1.jpg' },
  { label: 'Willow Flower Basket', url: '/images/flowers/flower-baskets/willow-flower-basket-1.jpg' },
  { label: 'Sunshine Rose Basket', url: '/images/flowers/flower-baskets/sunshine-rose-basket-1.jpg' },
  { label: 'Bridal Lily Bouquet', url: '/images/flowers/wedding-flowers/bridal-lily-bouquet-1.jpg' },
  { label: 'Blush Bridal Roses', url: '/images/flowers/wedding-flowers/blush-bridal-rose-bouquet-1.jpg' },
  { label: 'Estate Wedding Bouquet', url: '/images/flowers/wedding-flowers/classic-bridal-couple-bouquet-1.jpg' },
  { label: 'Silk Ivory Roses', url: '/images/flowers/artificial-flowers/silk-ivory-roses-1.jpg' },
  { label: 'Bespoke Atelier Bouquet', url: '/images/flowers/customized-bouquets/bespoke-atelier-bouquet-1.jpg' },
  { label: 'Florist Arranging (About Hero)', url: '/images/florist-arranging-main.jpg' },
  { label: 'Studio Top Collage', url: '/images/florist-studio-top.jpg' },
  { label: 'Chrysanthemum Study', url: '/images/polaroid-chrysanthemum.jpg' },
  { label: 'Studio Bottom Collage', url: '/images/florist-studio-bottom.jpg' }
];

export function AdminPage() {
  const {
    isAdminAuthenticated,
    adminUser,
    adminLogout,
    allProducts,
    allCategories,
    allSubcategories,
    allOccasions,
    orders,
    updateOrderStatus,
    deleteOrder,
    inquiries,
    updateInquiryStatus,
    deleteInquiry,
    landingConfig,
    updateLandingConfig,
    resetLandingConfig,
    aboutConfig,
    updateAboutConfig,
    resetAboutConfig,
    addCategory,
    updateCategory,
    deleteCategory,
    resetCategories,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
    resetSubcategories,
    addOccasion,
    updateOccasion,
    deleteOccasion,
    resetOccasions,
    addProduct,
    updateProduct,
    deleteProduct,
    subscribers,
    couponsCatalog,
    addPromoCoupon,
    togglePromoCoupon,
    deletePromoCoupon,
    formatPrice,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Inquiries Filters
  const [inqStatusFilter, setInqStatusFilter] = useState('all');
  const [inqSearch, setInqSearch] = useState('');

  // Orders Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  // Landing Page CMS Draft + Branch tab ('goa' | 'sangli')
  const [cmsDraft, setCmsDraftState] = useState(landingConfig);
  const [cmsDraftDirty, setCmsDraftDirty] = useState(false);
  const setCmsDraft = (nextDraft) => {
    setCmsDraftDirty(true);
    setCmsDraftState((current) =>
      typeof nextDraft === 'function' ? nextDraft(current) : nextDraft
    );
  };
  const [cmsBranchTab, setCmsBranchTab] = useState(adminUser?.branch || 'goa');
  const [editingCollectionIndex, setEditingCollectionIndex] = useState(null);
  useEffect(() => {
    if (!cmsDraftDirty) setCmsDraftState(landingConfig);
  }, [landingConfig, cmsDraftDirty]);
  useEffect(() => {
    if (adminUser?.branch) setCmsBranchTab(adminUser.branch);
  }, [adminUser?.branch]);
  useEffect(() => {
    setEditingCollectionIndex(null);
  }, [cmsBranchTab]);

  // About Page CMS Draft
  const [aboutDraft, setAboutDraft] = useState(aboutConfig);
  useEffect(() => {
    setAboutDraft(aboutConfig);
  }, [aboutConfig]);

  // Categories & Sub-Categories Add & Edit State
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: '',
    subtitle: '',
    flowerType: '',
    description: '',
    image: PRESET_IMAGES[0].url
  });
  const [editingCategory, setEditingCategory] = useState(null);

  const [showAddSubcategory, setShowAddSubcategory] = useState(false);
  const [newSubcategory, setNewSubcategory] = useState({
    name: '',
    mainCategory: allCategories[0]?.slug || 'event-flowers',
    subtitle: '',
    flowerType: '',
    description: '',
    image: PRESET_IMAGES[0].url
  });
  const [editingSubcategory, setEditingSubcategory] = useState(null);

  // Occasions Add & Edit State
  const [showAddOccasion, setShowAddOccasion] = useState(false);
  const [newOccasion, setNewOccasion] = useState({
    name: '',
    tagline: '',
    image: PRESET_IMAGES[0].url
  });
  const [editingOccasion, setEditingOccasion] = useState(null);

  // Flowers Catalog Filters, Add & Full Edit Modal State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategoryFilter, setProdCategoryFilter] = useState('all');
  const [showAddFlower, setShowAddFlower] = useState(false);
  const [newFlower, setNewFlower] = useState({
    name: '',
    category: allCategories[0]?.slug || 'event-flowers',
    collection: allSubcategories[0]?.slug || 'rose-bouquets',
    flowerType: 'Roses',
    price: '2499',
    originalPrice: '',
    badge: 'New Arrival',
    description: '',
    image: PRESET_IMAGES[0].url,
    occasions: ['birthday', 'special-gifts']
  });
  const [editingFlower, setEditingFlower] = useState(null);

  // Coupons Form
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'percent',
    value: '15',
    label: ''
  });

  if (!isAdminAuthenticated) {
    return <AdminLogin />;
  }

  // Real Metrics
  const totalRevenue = orders.reduce((acc, curr) => acc + (curr.total || 0), 0);
  const newInquiryCount = inquiries.filter((i) => i.status === 'New').length;
  const branchProducts = allProducts.filter((product) => product.ownerBranch === adminUser?.branch);
  const branchInfo = BRANCHES[adminUser?.branch] || BRANCHES.goa;

  // Filtered Inquiries (scoped to logged-in admin branch)
  const adminBranch = adminUser?.branch === 'goa' || adminUser?.branch === 'sangli' ? adminUser.branch : null;
  const filteredInquiries = inquiries.filter((inq) => {
    if (adminBranch && (inq.branch || 'goa').toLowerCase() !== adminBranch) return false;
    if (inqStatusFilter !== 'all' && inq.status !== inqStatusFilter) return false;
    if (inqSearch) {
      const q = inqSearch.toLowerCase();
      return (
        inq.name?.toLowerCase().includes(q) ||
        inq.email?.toLowerCase().includes(q) ||
        inq.message?.toLowerCase().includes(q) ||
        inq.id?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filtered Orders (scoped to logged-in admin branch)
  const filteredOrders = orders.filter((o) => {
    if (adminBranch && (o.branch || 'goa').toLowerCase() !== adminBranch) return false;
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
    if (orderSearch) {
      const term = orderSearch.toLowerCase();
      return (
        o.id.toLowerCase().includes(term) ||
        o.shippingAddress?.fullName?.toLowerCase().includes(term) ||
        o.shippingAddress?.city?.toLowerCase().includes(term)
      );
    }
    return true;
  });

  // Filtered Products
  const filteredProducts = branchProducts.filter((p) => {
    if (prodCategoryFilter !== 'all' && p.category !== prodCategoryFilter) return false;
    if (prodSearch) {
      const q = prodSearch.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.flowerType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const navigateTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  // --- Landing CMS Handlers ---
  const activeBranchDraft = cmsDraft?.branches?.[cmsBranchTab] || {};
  const activeFeaturedProducts = (() => {
    const branchProducts = allProducts.filter((product) => product.ownerBranch === cmsBranchTab);
    const limit = 4;
    const selectedIds = activeBranchDraft.featuredProductIds || [];

    if (selectedIds.length || activeBranchDraft.featuredProductSelectionMode === 'manual') {
      return selectedIds
        .map((id) => branchProducts.find((product) => product.id === id))
        .filter(Boolean)
        .slice(0, limit);
    }

    const priority = (product) =>
      product.id === activeBranchDraft.heroFeaturedProductId
        ? 2
        : Number(product.badge === 'Bestseller');
    return branchProducts
      .filter((product) => product.inStock !== false)
      .sort((a, b) => priority(b) - priority(a))
      .slice(0, limit);
  })();

  const updateBranchDraft = (patch) => {
    setCmsDraft((prev) => ({
      ...prev,
      branches: {
        ...(prev.branches || {}),
        [cmsBranchTab]: {
          ...(prev.branches?.[cmsBranchTab] || {}),
          ...patch
        }
      }
    }));
  };

  const updateFeaturedProductSelection = (productIds) => {
    updateBranchDraft({
      featuredProductIds: productIds,
      featuredProductLimit: 4,
      featuredProductSelectionMode: 'manual'
    });
  };

  const removeFeaturedProduct = (productId) => {
    const remaining = activeFeaturedProducts.filter((product) => product.id !== productId);
    updateFeaturedProductSelection(remaining.map((product) => product.id));
  };

  const updateCollectionCardDraft = (cardIndex, patch) => {
    const existing = Array.isArray(activeBranchDraft.collections)
      ? activeBranchDraft.collections
      : [];
    const updated = existing.map((item, idx) =>
      idx === cardIndex ? { ...item, ...patch } : item
    );
    updateBranchDraft({ collections: updated });
  };

  const addCollectionCardDraft = () => {
    const newIndex = (activeBranchDraft.collections || []).length;
    updateBranchDraft({
      collections: [
        ...(activeBranchDraft.collections || []),
        { tag: '', title: '', subtitle: '', image: '', to: '/shop' }
      ]
    });
    setEditingCollectionIndex(newIndex);
  };

  const removeCollectionCardDraft = (cardIndex) => {
    updateBranchDraft({
      collections: (activeBranchDraft.collections || []).filter((_, idx) => idx !== cardIndex)
    });
    setEditingCollectionIndex(null);
  };

  const handleSaveLanding = async (e) => {
    e.preventDefault();
    await updateLandingConfig(cmsDraft);
    setCmsDraftDirty(false);
  };

  const handleResetLanding = async () => {
    await resetLandingConfig();
    setCmsDraftDirty(false);
  };

  // --- About CMS Handlers ---
  const handleSaveAbout = (e) => {
    e.preventDefault();
    updateAboutConfig(aboutDraft);
  };

  const updateAboutStat = (idx, patch) => {
    const list = (aboutDraft.stats || []).map((s, i) => (i === idx ? { ...s, ...patch } : s));
    setAboutDraft({ ...aboutDraft, stats: list });
  };

  const updateAboutPillar = (idx, patch) => {
    const list = (aboutDraft.pillars || []).map((p, i) => (i === idx ? { ...p, ...patch } : p));
    setAboutDraft({ ...aboutDraft, pillars: list });
  };

  const updateAboutStep = (idx, patch) => {
    const list = (aboutDraft.processSteps || []).map((s, i) =>
      i === idx ? { ...s, ...patch } : s
    );
    setAboutDraft({ ...aboutDraft, processSteps: list });
  };

  // --- Category CRUD Handlers ---
  const handleCreateCategory = (e) => {
    e.preventDefault();
    const created = addCategory(newCategory);
    if (created) {
      setNewCategory({
        name: '',
        subtitle: '',
        flowerType: '',
        description: '',
        image: PRESET_IMAGES[0].url
      });
      setShowAddCategory(false);
    }
  };

  const handleSaveEditCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory) return;
    const saved = await updateCategory(editingCategory.id, {
      name: editingCategory.name.trim(),
      subtitle: editingCategory.subtitle.trim(),
      flowerType: editingCategory.flowerType.trim(),
      description: editingCategory.description.trim(),
      image: editingCategory.image.trim() || PRESET_IMAGES[0].url
    }, adminUser?.branch || null);
    if (saved) setEditingCategory(null);
  };

  // --- Sub-Category CRUD Handlers ---
  const handleCreateSubcategory = (e) => {
    e.preventDefault();
    const created = addSubcategory(newSubcategory);
    if (created) {
      setNewSubcategory({
        name: '',
        mainCategory: allCategories[0]?.slug || 'event-flowers',
        subtitle: '',
        flowerType: '',
        description: '',
        image: PRESET_IMAGES[0].url
      });
      setShowAddSubcategory(false);
    }
  };

  const handleSaveEditSubcategory = (e) => {
    e.preventDefault();
    if (!editingSubcategory) return;
    updateSubcategory(editingSubcategory.id || editingSubcategory.slug, {
      name: editingSubcategory.name.trim(),
      mainCategory: editingSubcategory.mainCategory,
      subtitle: (editingSubcategory.subtitle || '').trim(),
      flowerType: (editingSubcategory.flowerType || '').trim(),
      description: (editingSubcategory.description || '').trim(),
      image: (editingSubcategory.image || '').trim() || PRESET_IMAGES[0].url
    });
    setEditingSubcategory(null);
  };

  const handleDeleteSubcategory = (sub) => {
    const linked = allProducts.filter(
      (p) => (p.collection || p.subcategory) === sub.slug && p.category === sub.mainCategory
    ).length;
    const msg =
      linked > 0
        ? `Delete sub-category "${sub.name}" and its ${linked} flower(s)?`
        : `Delete sub-category "${sub.name}"?`;
    if (window.confirm(msg)) {
      deleteSubcategory(sub.id);
    }
  };

  // --- Occasion CRUD Handlers ---
  const handleCreateOccasion = (e) => {
    e.preventDefault();
    const created = addOccasion(newOccasion);
    if (created) {
      setNewOccasion({
        name: '',
        tagline: '',
        image: PRESET_IMAGES[0].url
      });
      setShowAddOccasion(false);
    }
  };

  const handleSaveEditOccasion = (e) => {
    e.preventDefault();
    if (!editingOccasion) return;
    updateOccasion(editingOccasion.id, {
      name: editingOccasion.name.trim(),
      tagline: editingOccasion.tagline.trim(),
      image: editingOccasion.image.trim() || PRESET_IMAGES[0].url
    });
    setEditingOccasion(null);
  };

  // --- Flower CRUD Handlers ---
  const handleCreateFlower = (e) => {
    e.preventDefault();
    if (!newFlower.name.trim()) return;
    addProduct(newFlower);
    setNewFlower({
      name: '',
      category: allCategories[0]?.slug || 'event-flowers',
      collection: allSubcategories[0]?.slug || 'rose-bouquets',
      flowerType: 'Roses',
      price: '2499',
      originalPrice: '',
      badge: 'New Arrival',
      description: '',
      image: PRESET_IMAGES[0].url,
      occasions: ['birthday', 'special-gifts']
    });
    setShowAddFlower(false);
  };

  const openEditFlowerModal = (prod) => {
    const mainCat = prod.category || allCategories[0]?.slug || 'event-flowers';
    const subCat =
      prod.collection ||
      prod.subcategory ||
      allSubcategories.find((s) => s.mainCategory === mainCat)?.slug ||
      mainCat;
    setEditingFlower({
      id: prod.id,
      name: prod.name || '',
      category: mainCat,
      collection: subCat,
      flowerType: prod.flowerType || '',
      price: String(prod.price || 1999),
      originalPrice: String(prod.originalPrice || ''),
      deliveryCharges: String(prod.deliveryCharges ?? 0),
      badge: prod.badge || '',
      description: prod.description || prod.shortDescription || '',
      image: prod.images?.[0] || PRESET_IMAGES[0].url,
      occasions: Array.isArray(prod.occasions) ? [...prod.occasions] : ['birthday'],
      inStock: prod.inStock !== false
    });
  };

  const handleSaveEditFlower = (e) => {
    e.preventDefault();
    if (!editingFlower) return;
    if (!editingFlower.name.trim()) {
      showToast('Flower name is required.', 'info');
      return;
    }
    const existingProduct = allProducts.find((product) => product.id === editingFlower.id);
    const priceNum = Math.max(1, Number(editingFlower.price) || 999);
    const origNum = Number(editingFlower.originalPrice) || Math.round(priceNum * 1.15);
    updateProduct(editingFlower.id, {
      name: editingFlower.name.trim(),
      category: editingFlower.category,
      collection: editingFlower.collection,
      subcategory: editingFlower.collection,
      flowerType: editingFlower.flowerType.trim() || 'Seasonal Blooms',
      price: priceNum,
      originalPrice: origNum,
      deliveryCharges: Math.max(0, Number(editingFlower.deliveryCharges) || 0),
      badge: editingFlower.badge.trim(),
      shortDescription: editingFlower.description.trim(),
      description: editingFlower.description.trim(),
      images: [
        editingFlower.image.trim() || PRESET_IMAGES[0].url,
        ...(existingProduct?.images?.slice(1) || [])
      ],
      occasions: editingFlower.occasions,
      inStock: editingFlower.inStock
    });
    showToast(`Updated "${editingFlower.name.trim()}"!`);
    setEditingFlower(null);
  };

  const handleDeleteFlower = (prod) => {
    deleteProduct(prod.id);
  };

  const handleDeleteCategory = (cat) => {
    const linked = allProducts.filter((p) => p.category === cat.slug).length;
    const msg =
      linked > 0
        ? `Delete category "${cat.name}"? (${linked} flower(s) currently reference this category.)`
        : `Delete category "${cat.name}"?`;
    if (window.confirm(msg)) {
      deleteCategory(cat.id);
    }
  };

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    if (addPromoCoupon(newCoupon)) {
      setNewCoupon({ code: '', type: 'percent', value: '15', label: '' });
    }
  };

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return iso;
    }
  };

  const tabTitles = {
    dashboard: { title: 'Dashboard Overview', sub: 'Live storefront stats, Goa & Sangli branches, and recent real activity.' },
    landing: { title: 'Landing Page Editor', sub: 'Edit the Home page content for your assigned branch.' },
    about: { title: 'About Page Editor', sub: 'Edit the About page hero, stats, story pillars, craft steps & studio CTA.' },
    categories: { title: 'Flower Categories', sub: 'Add extra categories, edit category details, or remove unused categories.' },
    occasions: { title: 'Shop Occasions', sub: 'Add new occasions, edit names/taglines, or remove occasions shown in Storefront & Flowers.' },
    products: { title: 'Flowers Catalog', sub: `Add, edit, or delete flowers owned by the ${branchInfo.label} branch.` },
    orders: { title: 'Client Orders', sub: 'Real customer orders placed from the storefront checkout.' },
    inquiries: { title: 'Contact Inquiries', sub: 'Real inquiries submitted via the Contact Us page.' },
    marketing: { title: 'Coupons & Subscribers', sub: 'Manage active promo codes and newsletter subscribers.' }
  };

  return (
    <div className="admin-workspace">
      {/* Mobile Sidebar Backdrop */}
      <div
        className={`admin-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Left Sidebar Navigation */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Admin sidebar navigation">
        <div>
          <div className="admin-sidebar-brand">
            <span className="admin-sidebar-eyebrow">Swaraj Florist Studio</span>
            <h2>Admin Panel</h2>
            <p>{adminUser?.email}</p>
          </div>

          <div className="admin-sidebar-section-label">Overview</div>
          <nav className="admin-sidebar-nav">
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => navigateTab('dashboard')}
            >
              <span className="admin-nav-item-left">
                <LayoutDashboard size={16} /> Dashboard
              </span>
            </button>
          </nav>

          <div className="admin-sidebar-section-label">Storefront Pages</div>
          <nav className="admin-sidebar-nav">
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'landing' ? 'active' : ''}`}
              onClick={() => navigateTab('landing')}
            >
              <span className="admin-nav-item-left">
                <LayoutTemplate size={16} /> Landing Page
              </span>
            </button>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => navigateTab('about')}
            >
              <span className="admin-nav-item-left">
                <LayoutTemplate size={16} /> About Page
              </span>
            </button>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'contact' ? 'active' : ''}`}
              onClick={() => navigateTab('contact')}
            >
              <span className="admin-nav-item-left">
                <MessageSquare size={16} /> Contact &amp; FAQs
              </span>
            </button>
          </nav>

          <div className="admin-sidebar-section-label">Catalog &amp; Taxonomy</div>
          <nav className="admin-sidebar-nav">
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => navigateTab('categories')}
            >
              <span className="admin-nav-item-left">
                <FolderPlus size={16} /> Categories
              </span>
              <span className="admin-nav-badge">{allCategories.length}</span>
            </button>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => navigateTab('products')}
            >
              <span className="admin-nav-item-left">
                <Flower2 size={16} /> Flowers
              </span>
              <span className="admin-nav-badge">{branchProducts.length}</span>
            </button>
          </nav>

          <div className="admin-sidebar-section-label">Operations</div>
          <nav className="admin-sidebar-nav">
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => navigateTab('orders')}
            >
              <span className="admin-nav-item-left">
                <ShoppingBag size={16} /> Orders
              </span>
              <span className="admin-nav-badge">{orders.length}</span>
            </button>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'inquiries' ? 'active' : ''}`}
              onClick={() => navigateTab('inquiries')}
            >
              <span className="admin-nav-item-left">
                <MessageSquare size={16} /> Inquiries
              </span>
              <span className="admin-nav-badge">
                {newInquiryCount > 0 ? `${newInquiryCount} New` : inquiries.length}
              </span>
            </button>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'marketing' ? 'active' : ''}`}
              onClick={() => navigateTab('marketing')}
            >
              <span className="admin-nav-item-left">
                <Tag size={16} /> Coupons &amp; Subscribers
              </span>
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-top-btn" style={{ justifyContent: 'center' }}>
            <ExternalLink size={14} /> View Live Storefront
          </Link>
          <button
            type="button"
            className="admin-top-btn danger"
            style={{ justifyContent: 'center' }}
            onClick={adminLogout}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="admin-main-area">
        <div className="admin-main-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button
              type="button"
              className="admin-mobile-sidebar-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={16} /> Menu
            </button>
            <div>
              <h1>{tabTitles[activeTab]?.title}</h1>
              <p>{tabTitles[activeTab]?.sub}</p>
            </div>
          </div>
        </div>

        {/* SECTION 1: DASHBOARD OVERVIEW */}
        {activeTab === 'dashboard' && (
          <>
            <div className="admin-kpi-grid">
              <div className="admin-kpi-card">
                <div className="admin-kpi-head">
                  <span>Active Flowers</span>
                  <Package size={16} color="var(--forest)" />
                </div>
                <div className="admin-kpi-value">{branchProducts.length}</div>
                <div className="admin-kpi-sub">{branchInfo.label} catalog</div>
              </div>

              <div className="admin-kpi-card">
                <div className="admin-kpi-head">
                  <span>Categories</span>
                  <FolderPlus size={16} color="var(--forest)" />
                </div>
                <div className="admin-kpi-value">{allCategories.length}</div>
                <div className="admin-kpi-sub">Live in storefront</div>
              </div>

              <div className="admin-kpi-card">
                <div className="admin-kpi-head">
                  <span>Real Orders</span>
                  <ShoppingBag size={16} color="var(--forest)" />
                </div>
                <div className="admin-kpi-value">{orders.length}</div>
                <div className="admin-kpi-sub">
                  Revenue: {formatPrice(totalRevenue)}
                </div>
              </div>

              <div className="admin-kpi-card">
                <div className="admin-kpi-head">
                  <span>Contact Inquiries</span>
                  <MessageSquare size={16} color="var(--forest)" />
                </div>
                <div className="admin-kpi-value">{inquiries.length}</div>
                <div className="admin-kpi-sub">
                  {newInquiryCount} New awaiting reply
                </div>
              </div>

              <div className="admin-kpi-card">
                <div className="admin-kpi-head">
                  <span>Subscribers</span>
                  <Users size={16} color="var(--forest)" />
                </div>
                <div className="admin-kpi-value">{subscribers.length}</div>
                <div className="admin-kpi-sub">Footer journal signups</div>
              </div>
            </div>

            {/* Assigned Branch Summary */}
            <div className="admin-overview-grid" style={{ marginBottom: '1.25rem' }}>
              <div className="admin-panel-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', textTransform: 'none', margin: 0 }}>
                        {branchInfo.label}
                      </h2>
                      <span className={`admin-chip branch-${adminUser.branch}`}>
                        {branchInfo.hasWeddings ? 'Weddings Enabled' : 'No Weddings'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
                      {landingConfig?.branches?.[adminUser.branch]?.specialtyNote || branchInfo.specialtyNote}
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem', fontSize: '0.82rem' }}>
                      <div style={{ padding: '0.6rem', background: '#fffdf9', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Flowers</div>
                        <strong style={{ color: 'var(--forest)' }}>{branchProducts.length}</strong>
                      </div>
                      <div style={{ padding: '0.6rem', background: '#fffdf9', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Orders</div>
                        <strong style={{ color: 'var(--forest)' }}>{orders.length}</strong>
                      </div>
                      <div style={{ padding: '0.6rem', background: '#fffdf9', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Inquiries</div>
                        <strong style={{ color: 'var(--forest)' }}>{inquiries.length}</strong>
                      </div>
                      <div style={{ padding: '0.6rem', background: '#fffdf9', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Revenue</div>
                        <strong style={{ color: 'var(--forest)' }}>{formatPrice(totalRevenue)}</strong>
                      </div>
                    </div>
                  </div>
            </div>

            {/* Quick Management Actions & Real Recent Activity */}
            <div className="admin-overview-grid">
              <div className="admin-panel-card">
                <div className="admin-panel-header" style={{ marginBottom: '0.9rem' }}>
                  <h2>Quick Actions</h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <button type="button" className="admin-btn-primary" onClick={() => navigateTab('landing')}>
                    <LayoutTemplate size={15} /> Edit Landing Page
                  </button>
                  <button type="button" className="admin-btn-primary" onClick={() => navigateTab('about')}>
                    <BookOpen size={15} /> Edit About Page
                  </button>
                  <button
                    type="button"
                    className="admin-btn-outline"
                    onClick={() => {
                      navigateTab('products');
                      setShowAddFlower(true);
                    }}
                  >
                    <Plus size={15} /> Add New Flower
                  </button>
                  <button
                    type="button"
                    className="admin-btn-outline"
                    onClick={() => {
                      navigateTab('categories');
                      setShowAddCategory(true);
                    }}
                  >
                    <FolderPlus size={15} /> Add Extra Category
                  </button>
                </div>
              </div>

              <div className="admin-panel-card">
                <div className="admin-panel-header" style={{ marginBottom: '0.9rem' }}>
                  <h2>Recent Live Activity</h2>
                  <TrendingUp size={16} color="var(--forest)" />
                </div>
                {orders.length === 0 && inquiries.length === 0 ? (
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>
                    No customer orders or contact inquiries yet. Real orders from Checkout and messages from Contact Us will appear here automatically.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.84rem' }}>
                    {orders.slice(0, 3).map((ord) => (
                      <div key={ord.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.55rem 0.75rem', background: '#fffdf9', borderRadius: '5px', border: '1px solid var(--border-color)' }}>
                        <span>
                          Order <strong>{ord.id}</strong> ({ord.branchName})
                        </span>
                        <strong style={{ color: 'var(--forest)' }}>{formatPrice(ord.total)}</strong>
                      </div>
                    ))}
                    {inquiries.slice(0, 3).map((inq) => (
                      <div key={inq.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.55rem 0.75rem', background: '#fffdf9', borderRadius: '5px', border: '1px solid var(--border-color)' }}>
                        <span>
                          Inquiry from <strong>{inq.name}</strong> ({inq.branch})
                        </span>
                        <span className={`admin-chip status-${inq.status.toLowerCase()}`}>{inq.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* SECTION 2: LANDING PAGE FULL EDITOR */}
        {activeTab === 'landing' && (
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div>
                <h2>Landing Page Live Editor</h2>
                <p style={{ fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                  Editing the Home page for your assigned branch. Shared header and footer settings remain global.
                </p>
              </div>
              <div className="admin-filters-row">
                <span className={`admin-chip branch-${adminUser.branch}`}>{branchInfo.label} Branch</span>
                <button type="button" className="admin-btn-primary" onClick={handleSaveLanding}>
                  <Save size={14} /> Save &amp; Publish Live
                </button>
              </div>
            </div>

              <form className="admin-cms-form" onSubmit={handleSaveLanding}>
                {/* Branch Switcher Bar */}
                <div className="admin-cms-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
                    <h3 style={{ margin: 0 }}>Active Branch Content ({branchInfo.label})</h3>
                  </div>
                </div>

                <div className="admin-cms-group">
                  <h3>Store Header</h3>
                  <AdminImageDropzone
                    label="Store Logo"
                    compact
                    value={cmsDraft.brandLogo || ''}
                    onChange={(img) => setCmsDraft({ ...cmsDraft, brandLogo: img })}
                    presets={PRESET_IMAGES}
                  />
                </div>

                {/* 1. Top Announcement Ribbon */}
                <div className="admin-cms-group">
                  <h3>1. Top Announcement Ribbon</h3>
                  <div className="admin-switch-row">
                    <span>Show top branch announcement ribbon</span>
                    <input
                      type="checkbox"
                      checked={cmsDraft.showRibbon !== false}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showRibbon: e.target.checked })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Welcome Message ({cmsBranchTab.toUpperCase()})</label>
                    <input
                      type="text"
                      value={activeBranchDraft.welcome || ''}
                      onChange={(e) => updateBranchDraft({ welcome: e.target.value })}
                    />
                  </div>
                </div>

                {/* 2. Hero Banner Section */}
                <div className="admin-cms-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h3 style={{ margin: 0 }}>2. Hero Banner Section ({cmsBranchTab.toUpperCase()})</h3>
                  </div>
                  <div className="admin-field-inline">
                    <label>Hero Eyebrow ({cmsBranchTab.toUpperCase()})</label>
                    <input
                      type="text"
                      value={activeBranchDraft.heroEyebrow || ''}
                      onChange={(e) => updateBranchDraft({ heroEyebrow: e.target.value })}
                    />
                  </div>
                  <div className="admin-two-col">
                    <div className="admin-field-inline">
                      <label>Hero Headline Line 1</label>
                      <input
                        type="text"
                        value={cmsDraft.heroTitleLine1 || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitleLine1: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Hero Italic Accent</label>
                      <input
                        type="text"
                        value={cmsDraft.heroTitleAccent || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitleAccent: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="admin-field-inline">
                    <label>Hero Subtitle ({cmsBranchTab.toUpperCase()})</label>
                    <textarea
                      rows={2}
                      value={activeBranchDraft.heroSubtitle || ''}
                      onChange={(e) => updateBranchDraft({ heroSubtitle: e.target.value })}
                    />
                  </div>
                  <AdminImageDropzone
                    label={`Hero Banner Image (${cmsBranchTab.toUpperCase()})`}
                    compact
                    value={activeBranchDraft.heroImage || ''}
                    onChange={(img) => updateBranchDraft({ heroImage: img })}
                    presets={PRESET_IMAGES}
                  />
                  <div className="admin-field-inline">
                    <label>Hero Image Description</label>
                    <input
                      type="text"
                      value={activeBranchDraft.heroImageAlt || ''}
                      onChange={(e) => updateBranchDraft({ heroImageAlt: e.target.value })}
                    />
                  </div>
                  <div className="admin-two-col">
                    <div className="admin-field-inline">
                      <label>Primary CTA Button</label>
                      <input
                        type="text"
                        value={cmsDraft.heroPrimaryBtnText || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroPrimaryBtnText: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Primary CTA Link</label>
                      <input
                        type="text"
                        value={cmsDraft.heroPrimaryBtnLink || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroPrimaryBtnLink: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Shop by Occasion Strip */}
                <div className="admin-cms-group">
                  <h3>3. Shop by Occasion Strip</h3>
                  <div className="admin-switch-row">
                    <span>Show &ldquo;Shop by occasion&rdquo; strip</span>
                    <input
                      type="checkbox"
                      checked={cmsDraft.showMoments !== false}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showMoments: e.target.checked })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Occasions Strip Title</label>
                    <input
                      type="text"
                      value={cmsDraft.momentsTitle || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, momentsTitle: e.target.value })}
                    />
                  </div>
                </div>

                {/* 4. Florist Favourites */}
                <div className="admin-cms-group">
                  <h3>4. Florist Favourites ({cmsBranchTab.toUpperCase()})</h3>
                  <div className="admin-switch-row">
                    <span>Show Florist Favourites section</span>
                    <input
                      type="checkbox"
                      checked={cmsDraft.showFeatured !== false}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showFeatured: e.target.checked })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Section Title</label>
                    <input
                      type="text"
                      value={cmsDraft.featuredTitle || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, featuredTitle: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Products shown in Florist Favourites ({cmsBranchTab.toUpperCase()})</label>
                    <small>Add or remove cards here. Edit Card opens that product’s image, name, category and price fields.</small>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.55rem' }}>
                      <select
                        value=""
                        disabled={activeFeaturedProducts.length >= 4}
                        aria-label="Add a product to Florist Favourites"
                        onChange={(e) => {
                          const productId = e.target.value;
                          if (!productId) return;
                          updateFeaturedProductSelection([
                            ...activeFeaturedProducts.map((product) => product.id),
                            productId
                          ]);
                        }}
                      >
                        <option value="">
                          {activeFeaturedProducts.length >= 4 ? 'Remove a card to add another' : 'Add a product…'}
                        </option>
                        {allProducts
                          .filter((product) =>
                            (!product.branches?.length || product.branches.includes(cmsBranchTab)) &&
                            !activeFeaturedProducts.some((featuredProduct) => featuredProduct.id === product.id)
                          )
                          .map((product) => (
                            <option key={product.id} value={product.id}>{product.name}</option>
                          ))}
                      </select>
                      {[...activeFeaturedProducts, ...FIXED_FLORIST_FAVOURITES.filter((f) => !activeFeaturedProducts.some((p) => p.id === f.id))].slice(0, 4).map((product) => (
                        <div
                          key={product.id}
                          className="admin-collection-editor-card admin-featured-product-row"
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                            <img
                              src={product.images?.[0] || PRESET_IMAGES[0].url}
                              alt={product.name}
                            />
                            <div style={{ minWidth: 0 }}>
                              <strong className="admin-featured-product-name">{product.name}</strong>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {product.flowerType || 'Seasonal Botanical'} · {formatPrice(product.price)}
                              </span>
                            </div>
                          </div>
                          <div className="admin-featured-product-actions">
                            <button
                              type="button"
                              className="admin-btn-outline"
                              onClick={() => openEditFlowerModal(product)}
                            >
                              <Pencil size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              className="admin-btn-outline"
                              onClick={() => removeFeaturedProduct(product.id)}
                            >
                              <Trash2 size={14} /> Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5. Explore Our Collections Section */}
                <div className="admin-cms-group">
                  <h3>5. Explore Our Collections ({cmsBranchTab.toUpperCase()})</h3>
                  <div className="admin-switch-row">
                    <span>Show collections section</span>
                    <input
                      type="checkbox"
                      checked={cmsDraft.showCollections !== false}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showCollections: e.target.checked })}
                    />
                  </div>
                  <div className="admin-two-col">
                    <div className="admin-field-inline">
                      <label>Heading</label>
                      <input
                        type="text"
                        value={cmsDraft.collectionTitle || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, collectionTitle: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Heading Accent</label>
                      <input
                        type="text"
                        value={cmsDraft.collectionTitleAccent || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, collectionTitleAccent: e.target.value })}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <small>Edit, add or remove the collection cards shown on the homepage. Publish Landing Page changes when ready.</small>
                    <button type="button" className="admin-btn-outline" onClick={addCollectionCardDraft}>
                      <Plus size={14} /> Add Collection Card
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {(activeBranchDraft.collections || []).map((col, idx) => (
                      <div key={idx} className="admin-collection-editor-card">
                        <div className="admin-collection-card-row">
                          <img src={col.image || PRESET_IMAGES[0].url} alt={col.title || ''} />
                          <div className="admin-collection-card-copy">
                            <strong className="admin-collection-card-title">{col.title || `Collection ${idx + 1}`}</strong>
                            <span>{[col.tag, col.subtitle].filter(Boolean).join(' · ') || 'No card description yet'}</span>
                          </div>
                          <div className="admin-collection-card-actions">
                            <button
                              type="button"
                              className="admin-btn-outline"
                              onClick={() => setEditingCollectionIndex(editingCollectionIndex === idx ? null : idx)}
                            >
                              <Pencil size={14} /> {editingCollectionIndex === idx ? 'Close' : 'Edit'}
                            </button>
                            <button
                              type="button"
                              className="admin-btn-outline"
                              onClick={() => removeCollectionCardDraft(idx)}
                            >
                              <Trash2 size={14} /> Remove
                            </button>
                          </div>
                        </div>
                        {editingCollectionIndex === idx && (
                          <div className="admin-collection-card-fields">
                            <div className="admin-two-col">
                              <div className="admin-field-inline">
                                <label>Card Title</label>
                                <input
                                  type="text"
                                  value={col.title || ''}
                                  onChange={(e) => updateCollectionCardDraft(idx, { title: e.target.value })}
                                />
                              </div>
                              <div className="admin-field-inline">
                                <label>Tag</label>
                                <input
                                  type="text"
                                  value={col.tag || ''}
                                  onChange={(e) => updateCollectionCardDraft(idx, { tag: e.target.value })}
                                />
                              </div>
                              <div className="admin-field-inline">
                                <label>Subtitle</label>
                                <input
                                  type="text"
                                  value={col.subtitle || ''}
                                  onChange={(e) => updateCollectionCardDraft(idx, { subtitle: e.target.value })}
                                />
                              </div>
                              <div className="admin-field-inline">
                                <label>Target Link</label>
                                <input
                                  type="text"
                                  value={col.to || ''}
                                  onChange={(e) => updateCollectionCardDraft(idx, { to: e.target.value })}
                                />
                              </div>
                            </div>
                            <AdminImageDropzone
                              label="Collection Card Image"
                              compact
                              value={col.image || ''}
                              onChange={(img) => updateCollectionCardDraft(idx, { image: img })}
                              presets={PRESET_IMAGES}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6. Studio Story */}
                <div className="admin-cms-group">
                  <h3>6. Studio Story</h3>
                  <div className="admin-switch-row">
                    <span>Show studio story section</span>
                    <input
                      type="checkbox"
                      checked={cmsDraft.showStory !== false}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showStory: e.target.checked })}
                    />
                  </div>
                  <div className="admin-two-col">
                    <div className="admin-field-inline">
                      <label>Eyebrow</label>
                      <input
                        type="text"
                        value={cmsDraft.storyEyebrow || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, storyEyebrow: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Heading</label>
                      <input
                        type="text"
                        value={cmsDraft.storyTitle || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, storyTitle: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="admin-field-inline">
                    <label>Description (use {'{branch}'} for selected store name)</label>
                    <textarea
                      rows={3}
                      value={cmsDraft.storyDescription || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, storyDescription: e.target.value })}
                    />
                  </div>
                  <AdminImageDropzone
                    label="Studio Story Image"
                    compact
                    value={cmsDraft.storyImage || ''}
                    onChange={(img) => setCmsDraft({ ...cmsDraft, storyImage: img })}
                    presets={PRESET_IMAGES}
                  />
                  <div className="admin-field-inline">
                    <label>Story Image Description</label>
                    <input
                      type="text"
                      value={cmsDraft.storyImageAlt || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, storyImageAlt: e.target.value })}
                    />
                  </div>
                  <div className="admin-two-col">
                    <div className="admin-field-inline">
                      <label>Build Bouquet Button Text</label>
                      <input
                        type="text"
                        value={cmsDraft.heroSecondaryBtnText || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroSecondaryBtnText: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Build Bouquet Button Link</label>
                      <input
                        type="text"
                        value={cmsDraft.heroSecondaryBtnLink || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroSecondaryBtnLink: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Story Link Text</label>
                      <input
                        type="text"
                        value={cmsDraft.storyLinkText || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, storyLinkText: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Story Link</label>
                      <input
                        type="text"
                        value={cmsDraft.storyLinkTo || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, storyLinkTo: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* 7. Visit Our Stores Banner */}
                <div className="admin-cms-group">
                  <h3>7. Visit Our Stores Banner</h3>
                  <div className="admin-switch-row">
                    <span>Show bottom Goa &amp; Sangli store banner</span>
                    <input
                      type="checkbox"
                      checked={cmsDraft.showBranchesBanner !== false}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, showBranchesBanner: e.target.checked })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Store Banner CTA Button</label>
                    <input
                      type="text"
                      value={cmsDraft.branchesCtaText || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, branchesCtaText: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Store Banner CTA Link</label>
                    <input
                      type="text"
                      value={cmsDraft.branchesCtaLink || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, branchesCtaLink: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Branch Switch Button (use {'{branch}'})</label>
                    <input
                      type="text"
                      value={cmsDraft.branchSwitchText || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, branchSwitchText: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Store Specialty Note ({cmsBranchTab.toUpperCase()})</label>
                    <input
                      type="text"
                      value={activeBranchDraft.specialtyNote || ''}
                      onChange={(e) => updateBranchDraft({ specialtyNote: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Locations Section Heading</label>
                    <input
                      type="text"
                      value={cmsDraft.locationsTitle || ''}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, locationsTitle: e.target.value })}
                    />
                  </div>
                  <div className="admin-two-col">
                    <div className="admin-field-inline">
                      <label>Store Display Name ({cmsBranchTab.toUpperCase()})</label>
                      <input
                        type="text"
                        value={activeBranchDraft.locationName || ''}
                        onChange={(e) => updateBranchDraft({ locationName: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Address ({cmsBranchTab.toUpperCase()})</label>
                      <input
                        type="text"
                        value={activeBranchDraft.address || ''}
                        onChange={(e) => updateBranchDraft({ address: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Contact Person ({cmsBranchTab.toUpperCase()})</label>
                      <input
                        type="text"
                        value={activeBranchDraft.contactName || ''}
                        onChange={(e) => updateBranchDraft({ contactName: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Phone ({cmsBranchTab.toUpperCase()})</label>
                      <input
                        type="text"
                        value={activeBranchDraft.phone || ''}
                        onChange={(e) => updateBranchDraft({ phone: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Email ({cmsBranchTab.toUpperCase()})</label>
                      <input
                        type="email"
                        value={activeBranchDraft.email || ''}
                        onChange={(e) => updateBranchDraft({ email: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Business Hours ({cmsBranchTab.toUpperCase()})</label>
                      <input
                        type="text"
                        value={activeBranchDraft.hours || ''}
                        onChange={(e) => updateBranchDraft({ hours: e.target.value })}
                      />
                    </div>
                  </div>
                  <AdminImageDropzone
                    label={`Store Image (${cmsBranchTab.toUpperCase()})`}
                    compact
                    value={activeBranchDraft.locationImage || ''}
                    onChange={(img) => updateBranchDraft({ locationImage: img })}
                    presets={PRESET_IMAGES}
                  />
                  <div className="admin-field-inline">
                    <label>Store Image Description</label>
                    <input
                      type="text"
                      value={activeBranchDraft.locationImageAlt || ''}
                      onChange={(e) => updateBranchDraft({ locationImageAlt: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button type="submit" className="admin-btn-primary">
                    <Save size={15} /> Publish Landing Changes
                  </button>
                  <Link to="/" className="admin-btn-outline">
                    <ExternalLink size={14} /> View Home Page
                  </Link>
                </div>
              </form>
          </div>
        )}

        {/* SECTION 3: ABOUT PAGE EDITOR */}
        {activeTab === 'contact' && (
          <div className="admin-cms-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ margin: 0 }}>Contact Page — Dynamic FAQs</h2>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Add, edit, or remove Frequently Asked Questions shown on the Contact page.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="admin-btn-outline"
                  onClick={() => {
                    const current = Array.isArray(cmsDraft.faqs)
                      ? cmsDraft.faqs
                      : [
                          { q: 'How does your Same-Day Hand-Delivery work?', a: 'For same-day delivery, check your PIN on the product page and contact our branch before cutoff.' },
                          { q: 'How do I care for my flowers upon arrival?', a: 'Trim 2-3 cm off the stems at a 45-degree angle under cold water and change water every 2 days.' },
                          { q: 'Can I request bespoke wedding or event floral arrangements?', a: 'Yes! Our master florists specialize in private galas, wedding floral architecture, and bespoke botanical styling.' },
                          { q: 'What is your 7-Day Bloom Vase Guarantee?', a: 'We guarantee at least 7 days of vase life under proper care.' }
                        ];
                    setCmsDraft({ ...cmsDraft, faqs: [...current, { q: '', a: '' }] });
                  }}
                >
                  <Plus size={15} /> Add FAQ
                </button>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={handleSaveLanding}
                >
                  Save Contact FAQs
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {(Array.isArray(cmsDraft.faqs)
                ? cmsDraft.faqs
                : [
                    { q: 'How does your Same-Day Hand-Delivery work?', a: 'For same-day delivery, check your PIN on the product page and contact our branch before cutoff.' },
                    { q: 'How do I care for my flowers upon arrival?', a: 'Trim 2-3 cm off the stems at a 45-degree angle under cold water and change water every 2 days.' },
                    { q: 'Can I request bespoke wedding or event floral arrangements?', a: 'Yes! Our master florists specialize in private galas, wedding floral architecture, and bespoke botanical styling.' },
                    { q: 'What is your 7-Day Bloom Vase Guarantee?', a: 'We guarantee at least 7 days of vase life under proper care.' }
                  ]
              ).map((faq, idx, list) => (
                <div
                  key={idx}
                  style={{
                    padding: '1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: '#fff'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--forest)' }}>FAQ #{idx + 1}</strong>
                    <button
                      type="button"
                      className="admin-btn-outline"
                      style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem', color: '#b91c1c', borderColor: '#fecaca' }}
                      onClick={() => {
                        const next = list.filter((_, i) => i !== idx);
                        setCmsDraft({ ...cmsDraft, faqs: next });
                      }}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                  <div className="admin-field-inline" style={{ marginBottom: '0.65rem' }}>
                    <label>Question</label>
                    <input
                      type="text"
                      value={faq.q}
                      placeholder="Enter FAQ question..."
                      onChange={(e) => {
                        const next = list.map((item, i) => (i === idx ? { ...item, q: e.target.value } : item));
                        setCmsDraft({ ...cmsDraft, faqs: next });
                      }}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Answer</label>
                    <textarea
                      rows={2}
                      value={faq.a}
                      placeholder="Enter FAQ answer..."
                      onChange={(e) => {
                        const next = list.map((item, i) => (i === idx ? { ...item, a: e.target.value } : item));
                        setCmsDraft({ ...cmsDraft, faqs: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div>
                <h2>About Page Live Editor</h2>
                <p style={{ fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                  Update all text, stats, story pillars, craft steps, and images displayed on the About page.
                </p>
              </div>
              <div className="admin-filters-row">
                <button type="button" className="admin-btn-primary" onClick={handleSaveAbout}>
                  <Save size={14} /> Save &amp; Publish Live
                </button>
              </div>
            </div>

            <form className="admin-cms-form" onSubmit={handleSaveAbout}>
              {/* Hero */}
              <div className="admin-cms-group">
                <h3>1. About Hero Section</h3>
                <div className="admin-field-inline">
                  <label>Hero Eyebrow</label>
                  <input
                    type="text"
                    value={aboutDraft.heroEyebrow || ''}
                    onChange={(e) => setAboutDraft({ ...aboutDraft, heroEyebrow: e.target.value })}
                  />
                </div>
                <AdminImageDropzone
                  label="About Hero Image"
                  value={aboutDraft.heroImage || ''}
                  onChange={(img) => setAboutDraft({ ...aboutDraft, heroImage: img })}
                  presets={PRESET_IMAGES}
                />
                <div className="admin-two-col">
                  <div className="admin-field-inline">
                    <label>Headline Line 1</label>
                    <input
                      type="text"
                      value={aboutDraft.heroTitleLine1 || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, heroTitleLine1: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Headline Line 2 + Italic Accent</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <input
                        type="text"
                        value={aboutDraft.heroTitleLine2 || ''}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, heroTitleLine2: e.target.value })}
                      />
                      <input
                        type="text"
                        value={aboutDraft.heroTitleAccent || ''}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, heroTitleAccent: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="admin-switch-row">
                  <span>Show hero banner</span>
                  <input
                    type="checkbox"
                    checked={cmsDraft.showHero !== false}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, showHero: e.target.checked })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Hero Description</label>
                  <textarea
                    rows={2}
                    value={aboutDraft.heroDescription || ''}
                    onChange={(e) => setAboutDraft({ ...aboutDraft, heroDescription: e.target.value })}
                  />
                </div>
                <div className="admin-two-col">
                  <div className="admin-field-inline">
                    <label>Caption Small Tag</label>
                    <input
                      type="text"
                      value={aboutDraft.heroCaptionTag || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, heroCaptionTag: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Caption Main Title</label>
                    <input
                      type="text"
                      value={aboutDraft.heroCaptionTitle || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, heroCaptionTitle: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* 4 Stats */}
              <div className="admin-cms-group">
                <h3>2. Studio Highlights (4 Stat Cards)</h3>
                <div className="admin-two-col">
                  {(aboutDraft.stats || []).map((st, idx) => (
                    <div key={idx} className="admin-collection-editor-card">
                      <div className="admin-two-col">
                        <div className="admin-field-inline">
                          <label>Value #{idx + 1}</label>
                          <input
                            type="text"
                            value={st.value || ''}
                            onChange={(e) => updateAboutStat(idx, { value: e.target.value })}
                          />
                        </div>
                        <div className="admin-field-inline">
                          <label>Label</label>
                          <input
                            type="text"
                            value={st.label || ''}
                            onChange={(e) => updateAboutStat(idx, { label: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="admin-field-inline">
                        <label>Detail</label>
                        <input
                          type="text"
                          value={st.detail || ''}
                          onChange={(e) => updateAboutStat(idx, { detail: e.target.value })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Creed Pillars */}
              <div className="admin-cms-group">
                <h3>3. Creed &amp; Story Pillars</h3>
                <div className="admin-two-col">
                  <AdminImageDropzone
                    label="Story Collage Image 1"
                    compact
                    value={aboutDraft.collageImg1 || ''}
                    onChange={(img) => setAboutDraft({ ...aboutDraft, collageImg1: img })}
                    presets={PRESET_IMAGES}
                  />
                  <AdminImageDropzone
                    label="Story Collage Image 2"
                    compact
                    value={aboutDraft.collageImg2 || ''}
                    onChange={(img) => setAboutDraft({ ...aboutDraft, collageImg2: img })}
                    presets={PRESET_IMAGES}
                  />
                </div>
                <AdminImageDropzone
                  label="Story Collage Image 3"
                  compact
                  value={aboutDraft.collageImg3 || ''}
                  onChange={(img) => setAboutDraft({ ...aboutDraft, collageImg3: img })}
                  presets={PRESET_IMAGES}
                />
                <div className="admin-two-col">
                  <div className="admin-field-inline">
                    <label>Section Heading</label>
                    <input
                      type="text"
                      value={aboutDraft.creedTitle || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, creedTitle: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Italic Word</label>
                    <input
                      type="text"
                      value={aboutDraft.creedTitleAccent || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, creedTitleAccent: e.target.value })}
                    />
                  </div>
                </div>
                {(aboutDraft.pillars || []).map((pil, idx) => (
                  <div key={pil.id || idx} className="admin-collection-editor-card">
                    <div className="admin-two-col">
                      <div className="admin-field-inline">
                        <label>Tab Name</label>
                        <input
                          type="text"
                          value={pil.tab || ''}
                          onChange={(e) => updateAboutPillar(idx, { tab: e.target.value })}
                        />
                      </div>
                      <div className="admin-field-inline">
                        <label>Eyebrow</label>
                        <input
                          type="text"
                          value={pil.eyebrow || ''}
                          onChange={(e) => updateAboutPillar(idx, { eyebrow: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="admin-field-inline">
                      <label>Heading</label>
                      <input
                        type="text"
                        value={pil.heading || ''}
                        onChange={(e) => updateAboutPillar(idx, { heading: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Paragraph 1</label>
                      <textarea
                        rows={2}
                        value={pil.paragraph1 || ''}
                        onChange={(e) => updateAboutPillar(idx, { paragraph1: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Paragraph 2</label>
                      <textarea
                        rows={2}
                        value={pil.paragraph2 || ''}
                        onChange={(e) => updateAboutPillar(idx, { paragraph2: e.target.value })}
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Highlight Quote</label>
                      <input
                        type="text"
                        value={pil.quote || ''}
                        onChange={(e) => updateAboutPillar(idx, { quote: e.target.value })}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 4-Step Craft Process & Bottom CTA */}
              <div className="admin-cms-group">
                <h3>4. Craftsmanship Steps &amp; Bottom CTA</h3>
                <div className="admin-two-col" style={{ marginBottom: '1rem' }}>
                  <div className="admin-field-inline">
                    <label>Section Eyebrow</label>
                    <input
                      type="text"
                      placeholder="FROM HARVEST TO HAND"
                      value={aboutDraft.processEyebrow || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, processEyebrow: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Section Main Title</label>
                    <input
                      type="text"
                      placeholder="How every bouquet"
                      value={aboutDraft.processTitle || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, processTitle: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Title Accent (Italic)</label>
                    <input
                      type="text"
                      placeholder="comes alive"
                      value={aboutDraft.processTitleAccent || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, processTitleAccent: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-two-col">
                  {(aboutDraft.processSteps || []).map((step, idx) => (
                    <div key={idx} className="admin-collection-editor-card">
                      <div className="admin-field-inline">
                        <label>Step {step.step} Title</label>
                        <input
                          type="text"
                          value={step.title || ''}
                          onChange={(e) => updateAboutStep(idx, { title: e.target.value })}
                        />
                      </div>
                      <div className="admin-field-inline">
                        <label>Description</label>
                        <textarea
                          rows={2}
                          value={step.description || ''}
                          onChange={(e) => updateAboutStep(idx, { description: e.target.value })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="admin-two-col">
                  <div className="admin-field-inline">
                    <label>Bottom Banner Eyebrow</label>
                    <input
                      type="text"
                      value={aboutDraft.ctaEyebrow || ''}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, ctaEyebrow: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Bottom Banner Title + Accent</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <input
                        type="text"
                        value={aboutDraft.ctaTitle || ''}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, ctaTitle: e.target.value })}
                      />
                      <input
                        type="text"
                        value={aboutDraft.ctaTitleAccent || ''}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, ctaTitleAccent: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="submit" className="admin-btn-primary">
                  <Save size={15} /> Publish About Page Changes
                </button>
                <Link to="/about" className="admin-btn-outline">
                  <ExternalLink size={14} /> View Live About Page
                </Link>
              </div>
            </form>
          </div>
        )}

        {/* SECTION 4: CATEGORIES MANAGER */}
        {activeTab === 'categories' && (
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div>
                <h2>Flower Categories ({allCategories.length})</h2>
                <p style={{ fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                  Add extra categories, edit existing ones, or delete categories. Any category added here can immediately be assigned to flowers.
                </p>
              </div>
              <div className="admin-filters-row">
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => setShowAddCategory(!showAddCategory)}
                >
                  <Plus size={14} /> {showAddCategory ? 'Close Form' : 'Add Extra Category'}
                </button>
              </div>
            </div>

            {showAddCategory && (
              <form className="admin-add-box" onSubmit={handleCreateCategory}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', textTransform: 'none', marginBottom: '0.85rem' }}>
                  Add Extra Category
                </h3>
                <div className="admin-two-col" style={{ marginBottom: '0.85rem' }}>
                  <div className="admin-field-inline">
                    <label>Category Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Festive Garlands"
                      value={newCategory.name}
                      onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Flower Type Label</label>
                    <input
                      type="text"
                      placeholder="e.g. Marigold & Jasmine"
                      value={newCategory.flowerType}
                      onChange={(e) => setNewCategory({ ...newCategory, flowerType: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Subtitle</label>
                    <input
                      type="text"
                      placeholder="e.g. Handwoven Ritual Blooms"
                      value={newCategory.subtitle}
                      onChange={(e) => setNewCategory({ ...newCategory, subtitle: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: '0.85rem' }}>
                  <AdminImageDropzone
                    label="Category Image"
                    compact
                    value={newCategory.image}
                    onChange={(img) => setNewCategory({ ...newCategory, image: img })}
                    presets={PRESET_IMAGES}
                  />
                </div>
                <div className="admin-field-inline" style={{ marginBottom: '0.85rem' }}>
                  <label>Description</label>
                  <input
                    type="text"
                    placeholder="Describe the blooms in this category..."
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  />
                </div>
                <button type="submit" className="admin-btn-primary">
                  <Plus size={14} /> Save Category
                </button>
              </form>
            )}

            <div className="admin-category-grid">
              {allCategories.map((cat) => {
                const goaCount = allProducts.filter(
                  (p) => p.category === cat.slug && (p.branches || []).includes('goa')
                ).length;
                const sangliCount = allProducts.filter(
                  (p) => p.category === cat.slug && (p.branches || []).includes('sangli')
                ).length;
                return (
                  <div key={cat.id} className="admin-category-card">
                    <div className="admin-category-card-top">
                      <img src={cat.image} alt={cat.name} className="admin-category-thumb" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Main: {cat.slug}</div>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', textTransform: 'none', margin: '2px 0' }}>
                          {cat.name}
                        </h4>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {cat.subtitle || cat.flowerType}
                        </div>
                      </div>
                    </div>
                    <div className="admin-category-card-foot">
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Goa: <strong>{goaCount}</strong> · Sangli: <strong>{sangliCount}</strong>
                      </span>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="admin-btn-outline"
                          style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                          onClick={() => setEditingCategory({ ...cat })}
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          title={`Delete ${cat.name}`}
                          style={{ padding: '4px 7px', color: '#8b2d2d' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SUB-CATEGORIES SECTION (`store/{mainCategory}/subcategories/{subCategory}`) */}
            <div style={{ marginTop: '2.25rem', paddingTop: '1.75rem', borderTop: '1px solid var(--border-color)' }}>
              <div className="admin-panel-header">
                <div>
                  <h2>Sub-Categories ({allSubcategories.length})</h2>
                  <p style={{ fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                    Stored inside Firestore under <code>store / &#123;mainCategory&#125; / subcategories / &#123;subCategory&#125; / products</code>.
                  </p>
                </div>
                <div className="admin-filters-row">
                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={() => setShowAddSubcategory(!showAddSubcategory)}
                  >
                    <Plus size={14} /> {showAddSubcategory ? 'Close Form' : 'Add Sub-Category'}
                  </button>
                </div>
              </div>

              {showAddSubcategory && (
                <form className="admin-add-box" onSubmit={handleCreateSubcategory}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', textTransform: 'none', marginBottom: '0.85rem' }}>
                    Add Sub-Category
                  </h3>
                  <div className="admin-two-col" style={{ marginBottom: '0.85rem' }}>
                    <div className="admin-field-inline">
                      <label>Parent Main Category *</label>
                      <select
                        value={newSubcategory.mainCategory}
                        onChange={(e) =>
                          setNewSubcategory({ ...newSubcategory, mainCategory: e.target.value })
                        }
                      >
                        {allCategories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="admin-field-inline">
                      <label>Sub-Category Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Exotic Orchids"
                        value={newSubcategory.name}
                        onChange={(e) =>
                          setNewSubcategory({ ...newSubcategory, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Flower Type Label</label>
                      <input
                        type="text"
                        placeholder="e.g. Orchids"
                        value={newSubcategory.flowerType}
                        onChange={(e) =>
                          setNewSubcategory({ ...newSubcategory, flowerType: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field-inline">
                      <label>Subtitle</label>
                      <input
                        type="text"
                        placeholder="e.g. Handcrafted Orchid Collection"
                        value={newSubcategory.subtitle}
                        onChange={(e) =>
                          setNewSubcategory({ ...newSubcategory, subtitle: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: '0.85rem' }}>
                    <AdminImageDropzone
                      label="Sub-Category Image"
                      compact
                      value={newSubcategory.image}
                      onChange={(img) => setNewSubcategory({ ...newSubcategory, image: img })}
                      presets={PRESET_IMAGES}
                    />
                  </div>
                  <button type="submit" className="admin-btn-primary">
                    <Plus size={14} /> Save Sub-Category
                  </button>
                </form>
              )}

              <div className="admin-category-grid">
                {allSubcategories.map((sub) => {
                  const mainName =
                    allCategories.find((c) => c.slug === sub.mainCategory)?.name || sub.mainCategory;
                  const count = allProducts.filter(
                    (p) => (p.collection || p.subcategory) === sub.slug && p.category === sub.mainCategory
                  ).length;
                  return (
                    <div key={`${sub.mainCategory}-${sub.slug}`} className="admin-category-card">
                      <div className="admin-category-card-top">
                        <img src={sub.image} alt={sub.name} className="admin-category-thumb" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                            {mainName} &rsaquo; {sub.slug}
                          </div>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.12rem', textTransform: 'none', margin: '2px 0' }}>
                            {sub.name}
                          </h4>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {sub.subtitle || sub.flowerType}
                          </div>
                        </div>
                      </div>
                      <div className="admin-category-card-foot">
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          Products: <strong>{count}</strong>
                        </span>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="admin-btn-outline"
                            style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                            onClick={() => setEditingSubcategory({ ...sub })}
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubcategory(sub)}
                            title={`Delete ${sub.name}`}
                            style={{ padding: '4px 7px', color: '#8b2d2d' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 4B: SHOP OCCASIONS (ADD, EDIT, DELETE) */}
        {activeTab === 'occasions' && (
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div>
                <h2>Shop Occasions ({allOccasions.length})</h2>
                <p style={{ fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                  Add new occasions, edit existing names/taglines, or delete occasions. Any occasion here can be assigned to flowers and appears on the storefront.
                </p>
              </div>
              <div className="admin-filters-row">
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => setShowAddOccasion(!showAddOccasion)}
                >
                  <Plus size={14} /> {showAddOccasion ? 'Close Form' : 'Add Occasion'}
                </button>
              </div>
            </div>

            {showAddOccasion && (
              <form className="admin-add-box" onSubmit={handleCreateOccasion}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', textTransform: 'none', marginBottom: '0.85rem' }}>
                  Add New Occasion
                </h3>
                <div className="admin-two-col" style={{ marginBottom: '0.85rem' }}>
                  <div className="admin-field-inline">
                    <label>Occasion Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Housewarming"
                      value={newOccasion.name}
                      onChange={(e) => setNewOccasion({ ...newOccasion, name: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Tagline</label>
                    <input
                      type="text"
                      placeholder="e.g. Warm Wishes & Fresh Beginnings"
                      value={newOccasion.tagline}
                      onChange={(e) => setNewOccasion({ ...newOccasion, tagline: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: '0.85rem' }}>
                  <AdminImageDropzone
                    label="Occasion Image"
                    compact
                    value={newOccasion.image}
                    onChange={(img) => setNewOccasion({ ...newOccasion, image: img })}
                    presets={PRESET_IMAGES}
                  />
                </div>
                <button type="submit" className="admin-btn-primary">
                  <Plus size={14} /> Save Occasion
                </button>
              </form>
            )}

            <div className="admin-category-grid">
              {allOccasions.map((occ) => {
                const goaCount = allProducts.filter(
                  (p) => Array.isArray(p.occasions) && p.occasions.includes(occ.slug) && (p.branches || []).includes('goa')
                ).length;
                const sangliCount = allProducts.filter(
                  (p) => Array.isArray(p.occasions) && p.occasions.includes(occ.slug) && (p.branches || []).includes('sangli')
                ).length;
                return (
                  <div key={occ.id} className="admin-category-card">
                    <div className="admin-category-card-top">
                      <img src={occ.image} alt={occ.name} className="admin-category-thumb" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{occ.slug}</div>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', textTransform: 'none', margin: '2px 0' }}>
                          {occ.name}
                        </h4>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {occ.tagline || 'Curated Occasion Florals'}
                        </div>
                      </div>
                    </div>
                    <div className="admin-category-card-foot">
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Goa: <strong>{goaCount}</strong> · Sangli: <strong>{sangliCount}</strong>
                      </span>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="admin-btn-outline"
                          style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                          onClick={() => setEditingOccasion({ ...occ })}
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteOccasion(occ.id)}
                          title={`Delete ${occ.name}`}
                          style={{ padding: '4px 7px', color: '#8b2d2d' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION 5: FLOWERS CATALOG (ADD, FULL EDIT, DELETE) */}
        {activeTab === 'products' && (
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div>
                <h2>Flowers Catalog ({branchProducts.length})</h2>
                <p style={{ fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                  Add, edit, and delete flowers owned by the {branchInfo.label} branch.
                </p>
              </div>
              <div className="admin-filters-row">
                <input
                  type="text"
                  placeholder="Search flower name..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                />
                <select value={prodCategoryFilter} onChange={(e) => setProdCategoryFilter(e.target.value)}>
                  <option value="all">All Categories</option>
                  {allCategories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => setShowAddFlower(!showAddFlower)}
                >
                  <Plus size={14} /> {showAddFlower ? 'Close Form' : 'Add New Flower'}
                </button>
              </div>
            </div>

            {showAddFlower && (
              <form className="admin-add-box" onSubmit={handleCreateFlower}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', textTransform: 'none', marginBottom: '0.85rem' }}>
                  Add New Floral Arrangement
                </h3>
                <div className="admin-two-col" style={{ marginBottom: '0.85rem' }}>
                  <div className="admin-field-inline">
                    <label>Arrangement Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Royal Sangli Bridal Bouquet"
                      value={newFlower.name}
                      onChange={(e) => setNewFlower({ ...newFlower, name: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Main Category</label>
                    <select
                      value={newFlower.category}
                      onChange={(e) => {
                        const nextMain = e.target.value;
                        const matchingSub = allSubcategories.find((s) => s.mainCategory === nextMain);
                        setNewFlower({
                          ...newFlower,
                          category: nextMain,
                          collection: matchingSub?.slug || nextMain
                        });
                      }}
                    >
                      <option value="all">All Categories</option>
                      {allCategories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="admin-field-inline">
                    <label>Sub-Category</label>
                    <select
                      value={newFlower.collection}
                      onChange={(e) => setNewFlower({ ...newFlower, collection: e.target.value })}
                    >
                      {allSubcategories
                        .filter((s) => s.mainCategory === newFlower.category)
                        .map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      {allSubcategories.filter((s) => s.mainCategory === newFlower.category).length === 0 && (
                        <option value={newFlower.category}>{newFlower.category}</option>
                      )}
                    </select>
                  </div>
                  <div className="admin-field-inline">
                    <label>Price (INR) *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={newFlower.price}
                      onChange={(e) => setNewFlower({ ...newFlower, price: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Flower Type</label>
                    <input
                      type="text"
                      placeholder="e.g. Roses, Lilies, Orchids"
                      value={newFlower.flowerType}
                      onChange={(e) => setNewFlower({ ...newFlower, flowerType: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '0.85rem' }}>
                  <AdminImageDropzone
                    label="Flower Image"
                    compact
                    value={newFlower.image}
                    onChange={(img) => setNewFlower({ ...newFlower, image: img })}
                    presets={PRESET_IMAGES}
                  />
                </div>

                <div className="admin-two-col" style={{ marginBottom: '0.85rem' }}>
                  <div className="admin-field-inline">
                    <label>Badge Label</label>
                    <input
                      type="text"
                      placeholder="e.g. Bestseller, Sangli Exclusive"
                      value={newFlower.badge}
                      onChange={(e) => setNewFlower({ ...newFlower, badge: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Short Description</label>
                    <input
                      type="text"
                      placeholder="Fresh seasonal blooms hand-tied in linen..."
                      value={newFlower.description}
                      onChange={(e) => setNewFlower({ ...newFlower, description: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '0.9rem' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                    Occasions
                  </div>
                  <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.84rem' }}>
                    {allOccasions.map((occ) => (
                      <label key={occ.slug} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={newFlower.occasions.includes(occ.slug)}
                          onChange={() => {
                            const has = newFlower.occasions.includes(occ.slug);
                            const next = has
                              ? newFlower.occasions.filter((x) => x !== occ.slug)
                              : [...newFlower.occasions, occ.slug];
                            setNewFlower({ ...newFlower, occasions: next });
                          }}
                        />
                        {occ.name}
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', fontSize: '0.84rem', flexWrap: 'wrap' }}>
                    <strong>Owner branch:</strong> {branchInfo.label}
                  </div>
                  <button type="submit" className="admin-btn-primary">
                    <Plus size={14} /> Save Flower to Store
                  </button>
                </div>
              </form>
            )}

            <div className="admin-products-grid">
              {filteredProducts.map((prod) => (
                <div key={prod.id} className="admin-product-item">
                  <img src={prod.images[0]} alt={prod.name} className="admin-product-thumb" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      {allCategories.find((c) => c.slug === prod.category)?.name || prod.category}
                      {' › '}
                      {allSubcategories.find((s) => s.slug === (prod.collection || prod.subcategory))?.name ||
                        prod.collection ||
                        prod.subcategory ||
                        prod.flowerType}
                    </div>
                    <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem', textTransform: 'none', margin: '2px 0 6px 0' }}>
                      {prod.name}
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>₹</span>
                      <input
                        type="number"
                        aria-label={`Price for ${prod.name}`}
                        value={prod.price}
                        onChange={(e) =>
                          updateProduct(prod.id, { price: Math.max(1, Number(e.target.value) || 0) })
                        }
                        style={{ width: '86px', padding: '3px 7px', fontSize: '0.82rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => updateProduct(prod.id, { inStock: prod.inStock === false })}
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '4px',
                          background: prod.inStock === false ? '#fdecec' : '#e6efe9',
                          color: prod.inStock === false ? '#8b2d2d' : '#213e32'
                        }}
                      >
                        {prod.inStock === false ? 'Out of Stock' : 'In Stock'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className={`admin-chip branch-${adminUser.branch}`}>{branchInfo.label}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="admin-btn-outline"
                          style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                          onClick={() => openEditFlowerModal(prod)}
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFlower(prod)}
                          style={{ color: '#8b2d2d', padding: '4px' }}
                          title={`Delete ${prod.name}`}
                          aria-label={`Delete ${prod.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 6: REAL CLIENT ORDERS */}
        {activeTab === 'orders' && (
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <h2>Client Orders ({orders.length})</h2>
              <div className="admin-filters-row">
                <input
                  type="text"
                  placeholder="Search order ID or client..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
                <select value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
                  <option value="all">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="In Atelier">In Atelier</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                No orders yet. Orders placed from Checkout will appear here automatically.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.1em' }}>
                      <th style={{ padding: '0.75rem' }}>Order ID</th>
                      <th style={{ padding: '0.75rem' }}>Client &amp; Branch</th>
                      <th style={{ padding: '0.75rem' }}>Items</th>
                      <th style={{ padding: '0.75rem' }}>Delivery Slot</th>
                      <th style={{ padding: '0.75rem' }}>Total</th>
                      <th style={{ padding: '0.75rem' }}>Status</th>
                      <th style={{ padding: '0.75rem' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((ord) => {
                      const isOpen = expandedOrderId === ord.id;
                      return (
                        <React.Fragment key={ord.id}>
                          <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <td style={{ padding: '0.85rem 0.75rem', fontWeight: 600 }}>{ord.id}</td>
                            <td style={{ padding: '0.85rem 0.75rem' }}>
                              <div>{ord.shippingAddress?.fullName || 'Client Patron'}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                                {ord.shippingAddress?.city || 'Goa'} · {ord.branchName || 'Goa Branch'}
                              </div>
                            </td>
                            <td style={{ padding: '0.85rem 0.75rem' }}>
                              {ord.items?.map((it, idx) => (
                                <div key={idx} style={{ fontSize: '0.8rem' }}>
                                  {it.name} &times;{it.quantity}
                                </div>
                              ))}
                            </td>
                            <td style={{ padding: '0.85rem 0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {ord.deliverySchedule?.date} <br /> {ord.deliverySchedule?.slot || 'Express'}
                            </td>
                            <td style={{ padding: '0.85rem 0.75rem', fontWeight: 600, color: 'var(--forest)' }}>
                              {formatPrice(ord.total)}
                            </td>
                            <td style={{ padding: '0.85rem 0.75rem' }}>
                              <select
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                                style={{ fontSize: '0.76rem', padding: '0.35rem 0.55rem' }}
                              >
                                <option value="Confirmed">Confirmed</option>
                                <option value="In Atelier">In Atelier</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td style={{ padding: '0.85rem 0.75rem', display: 'flex', gap: '0.35rem' }}>
                              <button
                                type="button"
                                className="admin-btn-outline"
                                style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                                onClick={() => setExpandedOrderId(isOpen ? null : ord.id)}
                              >
                                {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                {isOpen ? 'Hide' : 'View'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-outline"
                                style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                                onClick={() => setInvoiceOrder(ord)}
                              >
                                Invoice
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteOrder(ord.id)}
                                style={{ color: '#8b2d2d', padding: '4px' }}
                                title="Delete order"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                          {isOpen && (
                            <tr style={{ background: '#fffdf9', borderBottom: '1px solid var(--border-color)' }}>
                              <td colSpan={7} style={{ padding: '1rem 1.25rem', fontSize: '0.82rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                  <div>
                                    <strong>Shipping Address:</strong>
                                    <div>{ord.shippingAddress?.addressLine}</div>
                                    <div>
                                      {ord.shippingAddress?.city}, {ord.shippingAddress?.state} -{' '}
                                      {ord.shippingAddress?.pincode}
                                    </div>
                                    <div>Phone: {ord.shippingAddress?.phone}</div>
                                  </div>
                                  <div>
                                    <strong>Payment &amp; Promo:</strong>
                                    <div>Method: {ord.paymentMethod || 'UPI'}</div>
                                    <div>Coupon: {ord.couponCode || 'None'}</div>
                                    <div>Discount: {formatPrice(ord.discount || 0)}</div>
                                  </div>
                                  <div>
                                    <strong>Card Message:</strong>
                                    <div style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
                                      {ord.cardMessage || 'No card note attached.'}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {invoiceOrder && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '1rem'
            }}
            onClick={() => setInvoiceOrder(null)}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: '14px',
                maxWidth: '580px',
                width: '100%',
                padding: '2rem',
                boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ textAlign: 'center', borderBottom: '2px solid var(--forest)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', color: 'var(--forest)', fontWeight: 600 }}>
                  Swaraj Florist &apos;N&apos; Flower Decorators
                </div>
                <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Customer Invoice • {invoiceOrder.id}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem 1rem', fontSize: '0.84rem', marginBottom: '1.25rem', background: '#faf8f6', padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Customer</span>
                  <strong>{invoiceOrder.shippingAddress?.fullName || invoiceOrder.customerName || 'Guest'}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Order Date</span>
                  <strong>{new Date(invoiceOrder.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Payment</span>
                  <span>{invoiceOrder.paymentMethod || 'Razorpay (Online)'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Status</span>
                  <strong style={{ color: '#166534' }}>{invoiceOrder.status || 'Confirmed'}</strong>
                </div>
                {invoiceOrder.shippingAddress?.address && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Delivery Address</span>
                    <span>{invoiceOrder.shippingAddress.address}{invoiceOrder.shippingAddress.phone ? ` • ${invoiceOrder.shippingAddress.phone}` : ''}</span>
                  </div>
                )}
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', textAlign: 'left' }}>
                    <th style={{ padding: '0.5rem 0' }}>Item</th>
                    <th style={{ padding: '0.5rem 1rem', textAlign: 'center', width: '70px' }}>Qty</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'right', width: '90px' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoiceOrder.items || []).map((it, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1ece8' }}>
                      <td style={{ padding: '0.6rem 0.5rem 0.6rem 0' }}>{it.name}</td>
                      <td style={{ padding: '0.6rem 0', textAlign: 'center' }}>{it.quantity}</td>
                      <td style={{ padding: '0.6rem 0', textAlign: 'right', fontWeight: 600 }}>{formatPrice(it.price * it.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.1rem', fontWeight: 700, color: 'var(--forest)', padding: '0.85rem 1rem', background: '#f4f7f5', borderRadius: '10px', marginBottom: '1.25rem' }}>
                <span>Total Amount</span>
                <span>{formatPrice(invoiceOrder.total)}</span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="admin-btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    const ord = invoiceOrder;
                    const win = window.open('', '_blank', 'width=800,height=900');
                    if (!win) return;
                    const rows = (ord.items || []).map((it) => `<tr><td style="padding:10px 8px;border-bottom:1px solid #eee;">${it.name}</td><td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:center;">${it.quantity}</td><td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:right;">${formatPrice(it.price * it.quantity)}</td></tr>`).join('');
                    win.document.write(`<!doctype html><html><head><title>Invoice - ${ord.id}</title></head><body style="font-family:Georgia,serif;padding:40px;color:#1f2937;max-width:700px;margin:0 auto;"><div style="text-align:center;border-bottom:2px solid #213e32;padding-bottom:16px;margin-bottom:24px;"><h1 style="margin:0;color:#213e32;font-size:26px;">Swaraj Florist 'N' Flower Decorators</h1><p style="margin:6px 0 0;font-size:12px;letter-spacing:2px;color:#6b7280;text-transform:uppercase;">Customer Invoice &bull; ${ord.id}</p></div><p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;"><strong>Customer:</strong> ${ord.shippingAddress?.fullName || ord.customerName || 'Guest'}<br/><strong>Date:</strong> ${new Date(ord.date).toLocaleDateString('en-IN')}<br/><strong>Payment:</strong> ${ord.paymentMethod || 'Razorpay (Online)'} (${ord.status || 'Confirmed'})<br/>${ord.shippingAddress?.address ? `<strong>Address:</strong> ${ord.shippingAddress.address}` : ''}</p><table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;margin:20px 0;"><thead><tr style="background:#f4f7f5;text-align:left;"><th style="padding:10px 8px;">Item</th><th style="padding:10px 8px;text-align:center;">Qty</th><th style="padding:10px 8px;text-align:right;">Amount</th></tr></thead><tbody>${rows}</tbody></table><div style="text-align:right;font-family:Arial,sans-serif;font-size:18px;font-weight:bold;color:#213e32;margin-top:16px;">Total Amount: ${formatPrice(ord.total)}</div><script>window.onload=function(){window.print();}</script></body></html>`);
                    win.document.close();
                  }}
                >
                  Download / Print Invoice
                </button>
                <button
                  type="button"
                  className="admin-btn-outline"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setInvoiceOrder(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 7: REAL WEBSITE INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div>
                <h2>Website Client Inquiries ({inquiries.length})</h2>
                <p style={{ fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                  Real inquiries submitted from the Contact Us page arrive here automatically.
                </p>
              </div>
              <div className="admin-filters-row">
                <input
                  type="text"
                  placeholder="Search name, email, message..."
                  value={inqSearch}
                  onChange={(e) => setInqSearch(e.target.value)}
                />
                <select value={inqStatusFilter} onChange={(e) => setInqStatusFilter(e.target.value)}>
                  <option value="all">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>

            {filteredInquiries.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                No inquiries yet. Submit one from <Link to="/contact" style={{ color: 'var(--forest)', textDecoration: 'underline' }}>Contact Us</Link> to see it appear live!
              </div>
            ) : (
              <div className="admin-inquiry-list">
                {filteredInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className={`admin-inquiry-card ${inq.status === 'New' ? 'is-new' : ''}`}
                  >
                    <div className="admin-inquiry-top">
                      <div>
                        <div className="admin-inquiry-meta">
                          <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--forest)' }}>
                            {inq.name}
                          </strong>
                          <span className={`admin-chip branch-${inq.branch}`}>
                            <MapPin size={11} /> {inq.branch === 'sangli' ? 'Sangli Branch' : 'Goa Branch'}
                          </span>
                          <span className={`admin-chip status-${inq.status.toLowerCase()}`}>
                            {inq.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                          Ref: <strong>{inq.id}</strong> · {inq.occasion} · {formatDate(inq.date)}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <select
                          aria-label={`Status for ${inq.id}`}
                          value={inq.status}
                          onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                          style={{ padding: '0.4rem 0.65rem', fontSize: '0.78rem' }}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteInquiry(inq.id)}
                          title="Delete inquiry"
                          style={{ padding: '6px', color: '#8b2d2d' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="admin-inquiry-msg">{inq.message}</div>

                    <div className="admin-inquiry-footer">
                      <div className="admin-contact-links">
                        {inq.email && (
                          <a href={`mailto:${inq.email}`}>
                            <Mail size={13} /> {inq.email}
                          </a>
                        )}
                        {inq.phone && (
                          <a href={`tel:${inq.phone}`}>
                            <Phone size={13} /> {inq.phone}
                          </a>
                        )}
                      </div>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Source: {inq.source || 'Contact Page'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {invoiceOrder && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '1rem'
            }}
            onClick={() => setInvoiceOrder(null)}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: '14px',
                maxWidth: '580px',
                width: '100%',
                padding: '2rem',
                boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ textAlign: 'center', borderBottom: '2px solid var(--forest)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', color: 'var(--forest)', fontWeight: 600 }}>
                  Swaraj Florist &apos;N&apos; Flower Decorators
                </div>
                <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Customer Invoice • {invoiceOrder.id}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem 1rem', fontSize: '0.84rem', marginBottom: '1.25rem', background: '#faf8f6', padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Customer</span>
                  <strong>{invoiceOrder.shippingAddress?.fullName || invoiceOrder.customerName || 'Guest'}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Order Date</span>
                  <strong>{new Date(invoiceOrder.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Payment</span>
                  <span>{invoiceOrder.paymentMethod || 'Razorpay (Online)'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Status</span>
                  <strong style={{ color: '#166534' }}>{invoiceOrder.status || 'Confirmed'}</strong>
                </div>
                {invoiceOrder.shippingAddress?.address && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Delivery Address</span>
                    <span>{invoiceOrder.shippingAddress.address}{invoiceOrder.shippingAddress.phone ? ` • ${invoiceOrder.shippingAddress.phone}` : ''}</span>
                  </div>
                )}
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', textAlign: 'left' }}>
                    <th style={{ padding: '0.5rem 0' }}>Item</th>
                    <th style={{ padding: '0.5rem 1rem', textAlign: 'center', width: '70px' }}>Qty</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'right', width: '90px' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoiceOrder.items || []).map((it, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1ece8' }}>
                      <td style={{ padding: '0.6rem 0.5rem 0.6rem 0' }}>{it.name}</td>
                      <td style={{ padding: '0.6rem 0', textAlign: 'center' }}>{it.quantity}</td>
                      <td style={{ padding: '0.6rem 0', textAlign: 'right', fontWeight: 600 }}>{formatPrice(it.price * it.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.1rem', fontWeight: 700, color: 'var(--forest)', padding: '0.85rem 1rem', background: '#f4f7f5', borderRadius: '10px', marginBottom: '1.25rem' }}>
                <span>Total Amount</span>
                <span>{formatPrice(invoiceOrder.total)}</span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="admin-btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    const ord = invoiceOrder;
                    const win = window.open('', '_blank', 'width=800,height=900');
                    if (!win) return;
                    const rows = (ord.items || []).map((it) => `<tr><td style="padding:10px 8px;border-bottom:1px solid #eee;">${it.name}</td><td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:center;">${it.quantity}</td><td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:right;">${formatPrice(it.price * it.quantity)}</td></tr>`).join('');
                    win.document.write(`<!doctype html><html><head><title>Invoice - ${ord.id}</title></head><body style="font-family:Georgia,serif;padding:40px;color:#1f2937;max-width:700px;margin:0 auto;"><div style="text-align:center;border-bottom:2px solid #213e32;padding-bottom:16px;margin-bottom:24px;"><h1 style="margin:0;color:#213e32;font-size:26px;">Swaraj Florist 'N' Flower Decorators</h1><p style="margin:6px 0 0;font-size:12px;letter-spacing:2px;color:#6b7280;text-transform:uppercase;">Customer Invoice &bull; ${ord.id}</p></div><p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;"><strong>Customer:</strong> ${ord.shippingAddress?.fullName || ord.customerName || 'Guest'}<br/><strong>Date:</strong> ${new Date(ord.date).toLocaleDateString('en-IN')}<br/><strong>Payment:</strong> ${ord.paymentMethod || 'Razorpay (Online)'} (${ord.status || 'Confirmed'})<br/>${ord.shippingAddress?.address ? `<strong>Address:</strong> ${ord.shippingAddress.address}` : ''}</p><table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;margin:20px 0;"><thead><tr style="background:#f4f7f5;text-align:left;"><th style="padding:10px 8px;">Item</th><th style="padding:10px 8px;text-align:center;">Qty</th><th style="padding:10px 8px;text-align:right;">Amount</th></tr></thead><tbody>${rows}</tbody></table><div style="text-align:right;font-family:Arial,sans-serif;font-size:18px;font-weight:bold;color:#213e32;margin-top:16px;">Total Amount: ${formatPrice(ord.total)}</div><script>window.onload=function(){window.print();}</script></body></html>`);
                    win.document.close();
                  }}
                >
                  Download / Print Invoice
                </button>
                <button
                  type="button"
                  className="admin-btn-outline"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setInvoiceOrder(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 8: COUPONS & SUBSCRIBERS */}
        {activeTab === 'marketing' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            <div className="admin-panel-card">
              <div className="admin-panel-header">
                <h2>Promo Coupons ({couponsCatalog.length})</h2>
              </div>

              <form onSubmit={handleCreateCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem', background: '#fffdf9', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <div className="admin-two-col">
                  <div className="admin-field-inline">
                    <label>Code</label>
                    <input
                      type="text"
                      required
                      placeholder="SWARAJ15"
                      value={newCoupon.code}
                      onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Type</label>
                    <select
                      value={newCoupon.type}
                      onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}
                    >
                      <option value="percent">% Discount</option>
                      <option value="flat">Flat ₹ Off</option>
                      <option value="shipping">Free Shipping</option>
                    </select>
                  </div>
                </div>
                <div className="admin-two-col">
                  <div className="admin-field-inline">
                    <label>Value</label>
                    <input
                      type="number"
                      min="0"
                      disabled={newCoupon.type === 'shipping'}
                      value={newCoupon.value}
                      onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
                    />
                  </div>
                  <div className="admin-field-inline">
                    <label>Label</label>
                    <input
                      type="text"
                      placeholder="Festive 15% Off"
                      value={newCoupon.label}
                      onChange={(e) => setNewCoupon({ ...newCoupon, label: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="admin-btn-primary" style={{ alignSelf: 'flex-start' }}>
                  <Plus size={14} /> Add Coupon
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {couponsCatalog.map((c) => (
                  <div
                    key={c.code}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0.9rem', border: '1px solid var(--border-color)', borderRadius: '6px', background: '#fffdf9' }}
                  >
                    <div>
                      <strong style={{ color: 'var(--forest)', letterSpacing: '0.06em' }}>{c.code}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{c.label}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => togglePromoCoupon(c.code)}
                        className={`admin-branch-toggle ${c.active ? 'on' : ''}`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                      {!c.builtIn && (
                        <button
                          type="button"
                          onClick={() => deletePromoCoupon(c.code)}
                          style={{ color: '#8b2d2d' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-panel-card">
              <div className="admin-panel-header">
                <h2>Newsletter Subscribers ({subscribers.length})</h2>
              </div>
              {subscribers.length === 0 ? (
                <p style={{ fontSize: '0.86rem' }}>No newsletter signups yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {subscribers.map((sub, i) => (
                    <div
                      key={`${sub.email}-${i}`}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.7rem 0.9rem', border: '1px solid var(--border-color)', borderRadius: '6px', background: '#fffdf9', fontSize: '0.84rem' }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontWeight: 500 }}>
                        <Mail size={14} color="var(--forest)" /> {sub.email}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {formatDate(sub.date)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* EDIT FLOWER MODAL */}
      {editingFlower && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true" aria-label="Edit flower">
          <div className="admin-modal-card">
            <div className="admin-modal-head">
              <h3>Edit Flower</h3>
              <button type="button" onClick={() => setEditingFlower(null)} aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditFlower} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="admin-two-col">
                <div className="admin-field-inline">
                  <label>Flower Name *</label>
                  <input
                    type="text"
                    required
                    value={editingFlower.name}
                    onChange={(e) => setEditingFlower({ ...editingFlower, name: e.target.value })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Main Category</label>
                  <select
                    value={editingFlower.category}
                    onChange={(e) => {
                      const nextMain = e.target.value;
                      const matchingSub = allSubcategories.find((s) => s.mainCategory === nextMain);
                      setEditingFlower({
                        ...editingFlower,
                        category: nextMain,
                        collection: matchingSub?.slug || nextMain
                      });
                    }}
                  >
                    <option value="all">All Categories</option>
                    {allCategories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-field-inline">
                  <label>Sub-Category</label>
                  <select
                    value={editingFlower.collection || ''}
                    onChange={(e) => setEditingFlower({ ...editingFlower, collection: e.target.value })}
                  >
                    {allSubcategories
                      .filter((s) => s.mainCategory === editingFlower.category)
                      .map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.name}
                        </option>
                      ))}
                    {allSubcategories.filter((s) => s.mainCategory === editingFlower.category).length === 0 && (
                      <option value={editingFlower.category}>{editingFlower.category}</option>
                    )}
                  </select>
                </div>
                <div className="admin-field-inline">
                  <label>Price (INR) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingFlower.price}
                    onChange={(e) => setEditingFlower({ ...editingFlower, price: e.target.value })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Original Price (MRP)</label>
                  <input
                    type="number"
                    min="1"
                    value={editingFlower.originalPrice}
                    onChange={(e) => setEditingFlower({ ...editingFlower, originalPrice: e.target.value })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Delivery Charges (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0 (Free)"
                    value={editingFlower.deliveryCharges ?? '0'}
                    onChange={(e) => setEditingFlower({ ...editingFlower, deliveryCharges: e.target.value })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Flower Type</label>
                  <input
                    type="text"
                    value={editingFlower.flowerType}
                    onChange={(e) => setEditingFlower({ ...editingFlower, flowerType: e.target.value })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Badge</label>
                  <input
                    type="text"
                    placeholder="Bestseller, New Arrival..."
                    value={editingFlower.badge}
                    onChange={(e) => setEditingFlower({ ...editingFlower, badge: e.target.value })}
                  />
                </div>
              </div>

              <AdminImageDropzone
                label="Flower Image"
                compact
                value={editingFlower.image}
                onChange={(img) => setEditingFlower({ ...editingFlower, image: img })}
                presets={PRESET_IMAGES}
              />

              <div className="admin-field-inline">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={editingFlower.description}
                  onChange={(e) => setEditingFlower({ ...editingFlower, description: e.target.value })}
                />
              </div>

              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                  Owner Branch
                </div>
                <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.86rem' }}>
                  <strong>{branchInfo.label}</strong>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editingFlower.inStock}
                      onChange={(e) => setEditingFlower({ ...editingFlower, inStock: e.target.checked })}
                    />
                    In Stock
                  </label>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                  Occasions
                </div>
                <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.84rem' }}>
                  {allOccasions.map((occ) => (
                    <label key={occ.slug} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={editingFlower.occasions.includes(occ.slug)}
                        onChange={() => {
                          const has = editingFlower.occasions.includes(occ.slug);
                          const next = has
                            ? editingFlower.occasions.filter((x) => x !== occ.slug)
                            : [...editingFlower.occasions, occ.slug];
                          setEditingFlower({ ...editingFlower, occasions: next });
                        }}
                      />
                      {occ.name}
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.5rem' }}>
                <button type="button" className="admin-btn-outline" onClick={() => setEditingFlower(null)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Save size={14} /> Save Flower Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY MODAL */}
      {editingCategory && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true" aria-label="Edit category">
          <div className="admin-modal-card">
            <div className="admin-modal-head">
              <h3>Edit Category</h3>
              <button type="button" onClick={() => setEditingCategory(null)} aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditCategory} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="admin-two-col">
                <div className="admin-field-inline">
                  <label>Category Name *</label>
                  <input
                    type="text"
                    required
                    value={editingCategory.name || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Flower Type</label>
                  <input
                    type="text"
                    value={editingCategory.flowerType || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, flowerType: e.target.value })}
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Subtitle</label>
                  <input
                    type="text"
                    value={editingCategory.subtitle || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, subtitle: e.target.value })}
                  />
                </div>
              </div>
              <AdminImageDropzone
                label="Category Image"
                compact
                value={editingCategory.image || ''}
                onChange={(img) => setEditingCategory({ ...editingCategory, image: img })}
                presets={PRESET_IMAGES}
              />
              <div className="admin-field-inline">
                <label>Description</label>
                <textarea
                  rows={2}
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button type="button" className="admin-btn-outline" onClick={() => setEditingCategory(null)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Save size={14} /> Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SUB-CATEGORY MODAL */}
      {editingSubcategory && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true" aria-label="Edit sub-category">
          <div className="admin-modal-card">
            <div className="admin-modal-head">
              <h3>Edit Sub-Category</h3>
              <button type="button" onClick={() => setEditingSubcategory(null)} aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditSubcategory} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="admin-two-col">
                <div className="admin-field-inline">
                  <label>Parent Main Category *</label>
                  <select
                    value={editingSubcategory.mainCategory || ''}
                    onChange={(e) =>
                      setEditingSubcategory({ ...editingSubcategory, mainCategory: e.target.value })
                    }
                  >
                    <option value="all">All Categories</option>
                    {allCategories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-field-inline">
                  <label>Sub-Category Name *</label>
                  <input
                    type="text"
                    required
                    value={editingSubcategory.name || ''}
                    onChange={(e) =>
                      setEditingSubcategory({ ...editingSubcategory, name: e.target.value })
                    }
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Flower Type</label>
                  <input
                    type="text"
                    value={editingSubcategory.flowerType || ''}
                    onChange={(e) =>
                      setEditingSubcategory({ ...editingSubcategory, flowerType: e.target.value })
                    }
                  />
                </div>
                <div className="admin-field-inline">
                  <label>Subtitle</label>
                  <input
                    type="text"
                    value={editingSubcategory.subtitle || ''}
                    onChange={(e) =>
                      setEditingSubcategory({ ...editingSubcategory, subtitle: e.target.value })
                    }
                  />
                </div>
              </div>
              <AdminImageDropzone
                label="Sub-Category Image"
                compact
                value={editingSubcategory.image || ''}
                onChange={(img) => setEditingSubcategory({ ...editingSubcategory, image: img })}
                presets={PRESET_IMAGES}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button type="button" className="admin-btn-outline" onClick={() => setEditingSubcategory(null)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Save size={14} /> Save Sub-Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT OCCASION MODAL */}
      {editingOccasion && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true" aria-label="Edit occasion">
          <div className="admin-modal-card">
            <div className="admin-modal-head">
              <h3>Edit Occasion</h3>
              <button type="button" onClick={() => setEditingOccasion(null)} aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditOccasion} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="admin-field-inline">
                <label>Occasion Name *</label>
                <input
                  type="text"
                  required
                  value={editingOccasion.name || ''}
                  onChange={(e) => setEditingOccasion({ ...editingOccasion, name: e.target.value })}
                />
              </div>
              <div className="admin-field-inline">
                <label>Tagline</label>
                <input
                  type="text"
                  value={editingOccasion.tagline || ''}
                  onChange={(e) => setEditingOccasion({ ...editingOccasion, tagline: e.target.value })}
                />
              </div>
              <AdminImageDropzone
                label="Occasion Image"
                compact
                value={editingOccasion.image || ''}
                onChange={(img) => setEditingOccasion({ ...editingOccasion, image: img })}
                presets={PRESET_IMAGES}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button type="button" className="admin-btn-outline" onClick={() => setEditingOccasion(null)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Save size={14} /> Save Occasion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
