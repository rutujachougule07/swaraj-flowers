import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import {
  getIdTokenResult,
  onIdTokenChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { ref as storageRef, deleteObject } from 'firebase/storage';
import { storage } from '../firebase';
import { products as productsData, categories as categoriesData, upgradeProducts, upgradeSubcategories } from '../data/studioCollection';
import subcategoriesData from '../data/subcategories.json';
import occasionsData from '../data/occasions.json';
import customizerData from '../data/customizerData.json';
import {
  BRANCHES,
  BRANCH_LIST,
  DEFAULT_BRANCH_ID,
  normalizeBranchId,
  isProductAvailableInBranch
} from '../data/branches';
import {
  getLegacyPublicStoreOnce,
  deleteLegacyPublicStoreDoc,
  saveSiteConfigFields,
  subscribeSiteConfig,
  syncFullStoreHierarchy,
  saveMainCategoryToFirestore,
  deleteMainCategoryFromFirestore,
  saveSubcategoryToFirestore,
  deleteSubcategoryFromFirestore,
  saveProductToHierarchy,
  deleteProductFromHierarchy,
  isProductImageReferenced,
  subscribeStoreHierarchy,
  subscribeOrders,
  saveOrderToFirestore,
  updateOrderStatusInFirestore,
  deleteOrderFromFirestore,
  subscribeInquiries,
  saveInquiryToFirestore,
  updateInquiryStatusInFirestore,
  deleteInquiryFromFirestore,
  subscribeSubscribers,
  saveSubscriberToFirestore,
  getCustomerFromFirestore,
  saveCustomerToFirestore
} from '../utils/firestoreSync';

const AppContext =
  globalThis.__SWARAJ_APP_CONTEXT__ ||
  (globalThis.__SWARAJ_APP_CONTEXT__ = createContext(null));

const includeWeddingCategory = (categories) => {
  if (categories.some((category) => category.slug === 'wedding')) return categories;
  const weddingCategory = categoriesData.find((category) => category.slug === 'wedding');
  return weddingCategory ? [...categories, weddingCategory] : categories;
};

const DEFAULT_BOUQUET_CHOICES = customizerData.flowerTypes.slice(0, 4).map(({ id, name, image }) => ({
  id,
  title: name,
  image,
  to: `/customize?flower=${id}`
}));

const DEFAULT_LANDING_CONFIG = {
  brandLogo: '/images/swaraj-logo.png',
  brandLogoAlt: "Swaraj Florist 'N' Flower Decorators",
  searchPlaceholder: 'Search flowers, gifts & occasions',
  navAllLabel: 'All',
  navStoresLabel: 'Our stores',
  showRibbon: true,
  ribbonSuffix: 'Select store:',
  showHero: true,
  heroTitleLine1: 'Say it with',
  heroTitleAccent: 'flowers.',
  heroImageAlt: 'Garden roses, pink peonies and white orchids tied with burgundy satin',
  heroPrimaryBtnText: 'Shop flowers',
  heroPrimaryBtnLink: '/shop',
  heroSecondaryBtnText: 'Build a bouquet',
  heroSecondaryBtnLink: '/customize',
  showMoments: true,
  momentsTitle: 'Shop by category',
  showFeatured: true,
  featuredTitle: 'Florist favourites',
  featuredFallbackTitle: 'Choose your blooms',
  featuredLinkText: 'Shop all',
  featuredLinkTo: '/shop',
  featuredFallbackLinkText: 'Build a bouquet',
  featuredFallbackLinkTo: '/customize',
  fallbackChoiceLimit: 4,
  fallbackChoices: DEFAULT_BOUQUET_CHOICES,
  collectionEyebrow: 'CURATED BOTANICALS',
  collectionTitle: 'Explore our',
  collectionTitleAccent: 'collections',
  collectionLinkText: 'Explore collections',
  collectionLinkTo: '/shop',
  showCollections: true,
  storyEyebrow: 'Swaraj Florist',
  storyTitle: 'A bouquet of your own',
  storyDescription: 'Choose the flowers, wrap and ribbon. Add a personal note and our {branch} florists will tie it all together.',
  storyImage: '/images/studio-florist-hero.jpg',
  storyImageAlt: 'A florist gathering garden roses by hand',
  storyLinkText: 'Our story',
  storyLinkTo: '/about',
  showStory: true,
  locationsTitle: 'Visit our florists',
  showBranchesBanner: true,
  branchesCtaText: 'Store enquiries',
  branchesCtaLink: '/contact',
  branchSwitchText: 'Shop in {branch}',
  branches: {
    goa: {
      welcome: 'Welcome to Swaraj Florist — Goa Store',
      heroEyebrow: 'WELCOME TO SWARAJ FLORIST · GOA STORE',
      heroImage: '/images/swaraj-blush-bouquet.jpg',
      heroImageAlt: 'Garden roses, pink peonies and white orchids tied with burgundy satin',
      heroSubtitle:
        'Sunlit coastal bouquets, garden roses, Dutch tulips & curated gift hampers — fresh same-day delivery across Goa.',
      heroFeaturedProductId: 'studio-garden-rose',
      featuredProductIds: [],
      featuredProductLimit: 4,
      heroCaptionTag: 'GOA STORE PICK',
      specialtyNote:
        'Daily fresh bouquets, luxury hampers & coastal gifting (Wedding collections available exclusively at Sangli Store).',
      locationName: BRANCHES.goa.name,
      locationImage: '/images/flowers/mixed-flowers/orchid-phalaenopsis-1.jpg',
      locationImageAlt: 'Orchids from the Goa florist studio',
      address: BRANCHES.goa.address,
      contactName: BRANCHES.goa.contactName,
      phone: BRANCHES.goa.phone,
      email: BRANCHES.goa.email,
      hours: BRANCHES.goa.hours,
      collections: [
        {
          tag: '01 · Goa Signature',
          title: 'The rose edit',
          subtitle: 'Timeless velvet stems, hand-tied in linen.',
          image: '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg',
          to: '/shop?category=anniversary'
        },
        {
          tag: '02 · Soft Blush',
          title: 'A little luxury',
          subtitle: 'Peonies & carnations for thoughtful gestures.',
          image: '/images/flowers/pink-flower-bouquets/the-pink-peony-1.jpg',
          to: '/shop?category=birthday'
        },
        {
          tag: '03 · Coastal Mix',
          title: 'Orchids & seasonal',
          subtitle: 'Phalaenopsis orchids & sunlit mixed stems.',
          image: '/images/flowers/mixed-flowers/orchid-phalaenopsis-1.jpg',
          to: '/shop?category=event'
        },
        {
          tag: '04 · Artisanal',
          title: 'Woven baskets',
          subtitle: 'Countryside blooms in hand-woven willow.',
          image: '/images/flowers/flower-baskets/willow-flower-basket-1.jpg',
          to: '/shop?category=buckets'
        },
        {
          tag: '05 · Atelier',
          title: 'Bespoke bouquets',
          subtitle: 'Custom-crafted to your colour & mood.',
          image: '/images/flowers/customized-bouquets/bespoke-atelier-bouquet-1.jpg',
          to: '/customize'
        }
      ]
    },
    sangli: {
      welcome: 'Welcome to Swaraj Florist — Sangli Store',
      heroEyebrow: 'WELCOME TO SWARAJ FLORIST · SANGLI STORE',
      heroImage: '/images/swaraj-blush-bouquet.jpg',
      heroImageAlt: 'Garden roses, pink peonies and white orchids tied with burgundy satin',
      heroSubtitle:
        'Signature bouquets, bridal & wedding florals, ceremonial garlands & festive baskets handcrafted in Sangli.',
      heroFeaturedProductId: 'studio-bridal-lilies',
      featuredProductIds: [],
      featuredProductLimit: 4,
      heroCaptionTag: 'SANGLI STORE PICK',
      specialtyNote:
        'Complete bridal & wedding florals, bespoke bouquets, ceremonial baskets & daily fresh stems across Sangli.',
      locationName: BRANCHES.sangli.name,
      locationImage: '/images/flowers/rose-bouquets/blush-garden-roses-1.jpg',
      locationImageAlt: 'Garden roses from the Sangli florist studio',
      address: BRANCHES.sangli.address,
      contactName: BRANCHES.sangli.contactName,
      phone: BRANCHES.sangli.phone,
      email: BRANCHES.sangli.email,
      hours: BRANCHES.sangli.hours,
      collections: [
        {
          tag: '01 · Sangli Weddings',
          title: 'Wedding & bridal',
          subtitle: 'Bridal lilies, varmalas & wedding florals.',
          image: '/images/flowers/wedding-flowers/blush-bridal-rose-bouquet-1.jpg',
          to: '/shop?category=wedding'
        },
        {
          tag: '02 · Signature',
          title: 'The rose edit',
          subtitle: 'Velvet heritage roses & signature stems.',
          image: '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg',
          to: '/shop?category=anniversary'
        },
        {
          tag: '03 · Artisanal',
          title: 'Woven baskets',
          subtitle: 'Hand-woven willow & festive gift hampers.',
          image: '/images/flowers/flower-baskets/sunshine-rose-basket-1.jpg',
          to: '/shop?category=flower-baskets'
        },
        {
          tag: '04 · Pure & Serene',
          title: 'White blooms',
          subtitle: 'Pristine chrysanthemums & daisies for every ritual.',
          image: '/images/flowers/mixed-flowers/sunflower-wildflower-mix-1.jpg',
          to: '/shop?category=white-flower-bouquets'
        },
        {
          tag: '05 · Atelier',
          title: 'Bespoke bouquets',
          subtitle: 'Custom-crafted to your colour & mood.',
          image: '/images/flowers/mixed-flowers/lavender-rose-meadow-1.jpg',
          to: '/customize'
        }
      ]
    }
  }
};

const DEFAULT_ABOUT_CONFIG = {
  heroEyebrow: "OUR STORY · SWARAJ FLORIST 'N' FLOWER DECORATORS",
  heroTitleLine1: 'Rooted in craft,',
  heroTitleLine2: 'styled for',
  heroTitleAccent: 'memory.',
  heroDescription:
    'From delicate hand-tied bouquets to bespoke wedding floral architecture, Swaraj Florist brings farm-fresh botanical artistry to life across Goa and Sangli.',
  heroPrimaryBtnText: 'Explore bouquets',
  heroSecondaryBtnText: 'Build a custom bouquet',
  heroImage: '/images/studio-florist-hero.jpg',
  heroCaptionTag: 'MORNING ATELIER · 6:00 AM',
  heroCaptionTitle: 'Hand-tied daily in Goa & Sangli',
  heroCaptionBadge: 'Goa & Sangli Atelier',
  stats: [
    { value: '02', label: 'Boutique Studios', detail: 'Serving Goa & Sangli daily' },
    { value: '100%', label: 'Farm-Direct Stems', detail: 'Cut fresh at optimal bud stage' },
    { value: '7-Day', label: 'Vase Guarantee', detail: 'Conditioned for lasting bloom' },
    { value: 'Same-Day', label: 'Hand Delivery', detail: 'Hydration-packed courier care' }
  ],
  creedTitle: 'When arrangement meets',
  creedTitleAccent: 'storytelling.',
  collageImg1: '/images/studio-workbench-hd.jpg',
  collageImg2: '/images/flowers/white-flower-bouquets/white-chrysanthemums-1.jpg',
  collageImg3: '/images/flowers/customized-bouquets/pastel-ranunculus-wrap-1.jpg',
  pillars: [
    {
      id: 'philosophy',
      tab: 'Our Philosophy',
      eyebrow: 'Poetic Restraint',
      heading: 'Every stem chosen for expressive movement',
      paragraph1:
        'Every flower in our atelier is selected not merely for superficial symmetry, but for its living silhouette—a garden rose opening slowly over warm afternoons, a wild daisy arching toward morning light, or a crisp lily holding quiet grace.',
      paragraph2:
        'We compose with breathing room, natural foliage, and tactile linen wraps so every bouquet feels intimate, unhurried, and unmistakably personal.',
      quote: 'We never force blooms into rigid shapes; we listen to how each stem naturally wants to dance.'
    },
    {
      id: 'sourcing',
      tab: 'Ethical Sourcing',
      eyebrow: 'Soil to Studio',
      heading: 'Direct partnerships with ethical growers',
      paragraph1:
        'At Swaraj Florist, we partner closely with smallholder flower farms and regional polyhouse growers across Maharashtra and coastal belts, ensuring fair seasonal pricing and morning-cut freshness.',
      paragraph2:
        'Our stems travel in eco-conscious cold-chain hydration buckets rather than dry plastic sleeves, preserving natural fragrance and extending vase life well beyond arrival.',
      quote: 'Freshness begins long before the ribbon—it begins with healthy soil and unhurried morning harvests.'
    },
    {
      id: 'decor',
      tab: 'Weddings & Decor',
      eyebrow: 'Floral Architecture',
      heading: 'Intimate ceremonies & grand floral styling',
      paragraph1:
        "Beyond hand-tied bouquets, Swaraj Florist 'N' Flower Decorators designs bespoke floral installations for weddings, mandaps, coastal receptions, milestone anniversaries, and intimate dinner tables.",
      paragraph2:
        'From cascading bridal lilies and heritage floral garlands to sculptural stage decor at our Sangli store, our decorators tailor every petal palette to your venue and light.',
      quote: 'Spaces come alive when flowers echo the warmth of the people gathering inside them.'
    }
  ],
  processEyebrow: 'FROM HARVEST TO HAND',
  processTitle: 'How every bouquet',
  processTitleAccent: 'comes alive',
  processLinkText: "Shop today's harvest",
  processSteps: [
    {
      step: '01',
      title: 'Morning Harvest',
      description: 'Stems are hand-picked at dawn at peak bud firmness for rich scent and longevity.'
    },
    {
      step: '02',
      title: 'Botanical Conditioning',
      description: 'Each stem is trimmed at a 45° angle and rested in cool, nutrient-balanced water.'
    },
    {
      step: '03',
      title: 'Sculptural Hand-Tying',
      description: 'Florists spiral stems by hand, layering texture, foliage, and natural linen wraps.'
    },
    {
      step: '04',
      title: 'Hydration-Packed Delivery',
      description: 'Hand-carried across Goa and Sangli with care notes and botanical plant food.'
    }
  ],
  branchesEyebrow: 'VISIT OUR ATELIERS',
  branchesTitle: 'Two studios, one',
  branchesTitleAccent: 'craft',
  ctaEyebrow: 'BESPOKE FLORISTRY & EVENTS',
  ctaTitle: "Let's style your next",
  ctaTitleAccent: 'moment'
};

const DEFAULT_COUPONS = [
  {
    code: 'BLOOM10',
    type: 'percent',
    value: 10,
    label: '10% Off Studio Blooms',
    active: true,
    builtIn: true
  },
  {
    code: 'SWARAJ500',
    type: 'flat',
    value: 500,
    label: '₹500 Off Orders',
    active: true,
    builtIn: true
  },
  {
    code: 'FREESHIP',
    type: 'shipping',
    value: 0,
    label: 'Complimentary Studio Delivery',
    active: true,
    builtIn: true
  }
];

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // One-time clean reset of legacy localhost cache for v10 schema
  if (typeof window !== 'undefined' && !localStorage.getItem('swaraj_clean_v10')) {
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('swaraj_') || k.startsWith('magnolia_')) {
          localStorage.removeItem(k);
        }
      });
      localStorage.setItem('swaraj_clean_v10', '1');
    } catch {
      // ignore storage errors
    }
  }

  // Products & taxonomy
  const deletedProductIdsRef = useRef(new Set());
  const getDeletedIds = () => {
    const ids = new Set(deletedProductIdsRef.current);
    try {
      const ls = JSON.parse(localStorage.getItem('swaraj_deleted_products_v1') || '[]');
      if (Array.isArray(ls)) ls.forEach((id) => ids.add(id));
    } catch {}
    try {
      const m = document.cookie.match(/(?:^|; )swaraj_del=([^;]*)/);
      if (m) JSON.parse(decodeURIComponent(m[1])).forEach((id) => ids.add(id));
    } catch {}
    return ids;
  };
  const persistDeletedProductIdsLocally = (ids) => {
    deletedProductIdsRef.current = new Set(ids);
    try {
      localStorage.setItem('swaraj_deleted_products_v1', JSON.stringify(ids));
    } catch (error) {
      console.error('Could not persist deleted flower IDs locally:', error);
    }
    try {
      document.cookie = `swaraj_del=${encodeURIComponent(JSON.stringify(ids))}; path=/; max-age=31536000`;
    } catch (error) {
      console.error('Could not persist deleted flower IDs in the browser cookie:', error);
    }
  };
  const [allProducts, setAllProducts] = useState(() => {
    try {
      localStorage.removeItem('swaraj_products_v7');
    } catch {}
    return [];
  });

  // Categories persisted in localStorage
  const [allCategories, setAllCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_categories_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some((c) => c?.slug === 'for-someone-special')) {
          return includeWeddingCategory(
            parsed.map((c) =>
              c?.id === 'anniversary' && c?.name === 'Anniversary & Chocolates' ? { ...c, name: 'Anniversary' } : c
            )
          );
        }
      }
    } catch {
      // fallback to default categories
    }
    return categoriesData;
  });

  // Sub-Categories persisted in localStorage
  const [allSubcategories, setAllSubcategories] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_subcategories_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some((s) => s?.slug === 'weddings-decor')) {
          return upgradeSubcategories(parsed);
        }
      }
    } catch {
      // fallback to default subcategories
    }
    return subcategoriesData;
  });

  // Occasions persisted in localStorage
  const [allOccasions, setAllOccasions] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_occasions_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to default occasions
    }
    return occasionsData;
  });

  // Landing Page CMS Configuration persisted in localStorage
  const [landingConfig, setLandingConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_landing_config_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_LANDING_CONFIG,
          ...parsed,
          branches: {
            goa: { ...DEFAULT_LANDING_CONFIG.branches.goa, ...(parsed.branches?.goa || {}) },
            sangli: { ...DEFAULT_LANDING_CONFIG.branches.sangli, ...(parsed.branches?.sangli || {}) }
          }
        };
      }
      return DEFAULT_LANDING_CONFIG;
    } catch {
      return DEFAULT_LANDING_CONFIG;
    }
  });

  // About Page CMS Configuration persisted in localStorage
  const [aboutConfig, setAboutConfig] = useState(() => {
    const legacyImageUpgrades = {
      '/images/florist-arranging-main.jpg': '/images/studio-florist-hero.jpg',
      '/images/florist-studio-top.jpg': '/images/studio-workbench-hd.jpg',
      '/images/polaroid-chrysanthemum.jpg': '/images/flowers/white-flower-bouquets/white-chrysanthemums-1.jpg',
      '/images/florist-studio-bottom.jpg': '/images/flowers/customized-bouquets/pastel-ranunculus-wrap-1.jpg'
    };
    const upgradePath = (img, fallback) => legacyImageUpgrades[img] || img || fallback;
    try {
      const saved = localStorage.getItem('swaraj_about_config_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_ABOUT_CONFIG,
          ...parsed,
          heroImage: upgradePath(parsed.heroImage, DEFAULT_ABOUT_CONFIG.heroImage),
          collageImg1: upgradePath(parsed.collageImg1, DEFAULT_ABOUT_CONFIG.collageImg1),
          collageImg2: upgradePath(parsed.collageImg2, DEFAULT_ABOUT_CONFIG.collageImg2),
          collageImg3: upgradePath(parsed.collageImg3, DEFAULT_ABOUT_CONFIG.collageImg3)
        };
      }
      return DEFAULT_ABOUT_CONFIG;
    } catch {
      return DEFAULT_ABOUT_CONFIG;
    }
  });

  // Real Website Inquiries persisted in localStorage (no fake seeded inquiries)
  const [inquiries, setInquiries] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_inquiries_v2');
      if (saved) return JSON.parse(saved);
      const legacy = localStorage.getItem('swaraj_inquiries');
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (Array.isArray(parsed)) {
          return parsed.filter((item) => item && item.id !== 'INQ-4821' && item.id !== 'INQ-4790');
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  // Newsletter Subscribers persisted in localStorage
  const [subscribers, setSubscribers] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_subscribers');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Promo Coupons Catalog persisted in localStorage
  const [couponsCatalog, setCouponsCatalog] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_coupons');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('swaraj_coupons', JSON.stringify(DEFAULT_COUPONS));
      return DEFAULT_COUPONS;
    } catch {
      return DEFAULT_COUPONS;
    }
  });

  const [adminUser, setAdminUser] = useState(null);
  useEffect(() => {
    try {
      localStorage.removeItem('swaraj_admin_session');
    } catch (error) {
      console.error('Could not clear the legacy admin session:', error);
    }

    let active = true;
    const unsubscribe = onIdTokenChanged(
      auth,
      async (firebaseUser) => {
        if (!firebaseUser) {
          if (active) setAdminUser(null);
          return;
        }

        try {
          const token = await getIdTokenResult(firebaseUser);
          const branch = token.claims.branch;
          if (active) {
            setAdminUser(
              token.claims.admin === true &&
                token.claims.role === 'branch_admin' &&
                Object.prototype.hasOwnProperty.call(BRANCHES, branch)
                ? {
                    name: firebaseUser.displayName || 'Swaraj Branch Admin',
                    email: firebaseUser.email || '',
                    photoURL: firebaseUser.photoURL || '',
                    uid: firebaseUser.uid,
                    provider: firebaseUser.providerData[0]?.providerId || 'firebase',
                    role: 'branch_admin',
                    branch
                  }
                : null
            );
          }
        } catch (error) {
          console.error('Could not verify Firebase admin claims:', error);
          if (active) setAdminUser(null);
        }
      },
      (error) => {
        console.error('Firebase admin auth listener failed:', error);
        if (active) setAdminUser(null);
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Active Studio Branch ('goa' | 'sangli') persisted in localStorage
  const [selectedBranch, setSelectedBranch] = useState(() => {
    try {
      const urlBranch = new URLSearchParams(window.location.search).get('branch');
      if (urlBranch) return normalizeBranchId(urlBranch);
      const saved = localStorage.getItem('swaraj_branch');
      return saved ? normalizeBranchId(saved) : DEFAULT_BRANCH_ID;
    } catch {
      return DEFAULT_BRANCH_ID;
    }
  });

  const activeBranch = BRANCHES[selectedBranch] || BRANCHES[DEFAULT_BRANCH_ID];

  // Filter products & categories for the selected branch
  const products = useMemo(
    () => allProducts.filter((p) => isProductAvailableInBranch(p, selectedBranch)),
    [allProducts, selectedBranch]
  );

  const CATEGORY_ORDER = [
    'birthday',
    'anniversary',
    'wedding',
    'for-someone-special',
    'chocolate-teddy-bouquets',
    'condolence',
    'other-occasions'
  ];

  const categories = useMemo(
    () =>
      allCategories
        .map((cat) => {
          if (!activeBranch.hasWeddings && ['wedding', 'wedding-flowers'].includes(cat.slug)) return null;
          if (
            Array.isArray(cat.branches) &&
            cat.branches.length > 0 &&
            !cat.branches.includes(selectedBranch) &&
            !(cat.slug === 'wedding' && activeBranch.hasWeddings)
          ) {
            return null;
          }
          const matching = products.filter((p) => p.category === cat.slug);
          const branchPatch = cat.branchOverrides?.[selectedBranch] || {};
          return { ...cat, ...branchPatch, itemCount: matching.length };
        })
        .filter(Boolean)
        .sort((a, b) => {
          const ia = CATEGORY_ORDER.indexOf(a.slug);
          const ib = CATEGORY_ORDER.indexOf(b.slug);
          return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        }),
    [allCategories, products, selectedBranch]
  );

  const subcategories = useMemo(
    () =>
      allSubcategories
        .map((sub) => {
          if (!activeBranch.hasWeddings && ['wedding', 'wedding-flowers'].includes(sub.mainCategory)) {
            return null;
          }
          if (Array.isArray(sub.branches) && sub.branches.length > 0 && !sub.branches.includes(selectedBranch)) {
            return null;
          }
          const matching = products.filter(
            (p) => (p.collection || p.subcategory) === sub.slug && p.category === sub.mainCategory
          );
          return { ...sub, itemCount: matching.length };
        })
        .filter(Boolean),
    [allSubcategories, products, selectedBranch, activeBranch.hasWeddings]
  );

  const occasions = useMemo(
    () =>
      allOccasions.filter((occ) => activeBranch.hasWeddings || occ.slug !== 'wedding'),
    [allOccasions, activeBranch.hasWeddings]
  );

  // Cart state persisted in localStorage
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Wishlist state persisted in localStorage
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Real Orders state persisted in localStorage (no fake seeded orders)
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_orders_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Coupon state
  const [coupon, setCoupon] = useState(null); // { code, discountPercent, discountAmount }
  const [couponError, setCouponError] = useState('');

  // UI Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  // User Authentication state (starts signed out until customer signs in)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('swaraj_user_v1') || localStorage.getItem('swaraj_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' | 'register'

  const hashPassword = async (plain) => {
    const text = String(plain || '');
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const data = new TextEncoder().encode(text);
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return btoa(unescape(encodeURIComponent(text)));
  };

  const getLocalCustomers = () => {
    try {
      const raw = localStorage.getItem('swaraj_customers_v1');
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  };

  const saveLocalCustomer = (customer) => {
    try {
      const all = getLocalCustomers();
      all[customer.email] = customer;
      localStorage.setItem('swaraj_customers_v1', JSON.stringify(all));
    } catch (e) {
      console.error(e);
    }
  };

  const login = async (email, password) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    if (!cleanEmail || !cleanPass) {
      return { ok: false, error: 'Please enter your email and password.' };
    }

    const localCustomers = getLocalCustomers();
    const remoteCustomer = await getCustomerFromFirestore(cleanEmail);
    const customer = remoteCustomer || localCustomers[cleanEmail] || null;

    if (!customer) {
      return { ok: false, error: 'No account found with this email. Please register first.' };
    }

    const enteredHash = await hashPassword(cleanPass);
    if (customer.passwordHash !== enteredHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    // Keep local cache synced with Firestore record
    saveLocalCustomer(customer);

    const sessionUser = {
      name: customer.name,
      email: customer.email,
      phone: customer.phone || '',
      tier: customer.tier || 'Botanical Member'
    };
    setUser(sessionUser);
    try {
      localStorage.setItem('swaraj_user_v1', JSON.stringify(sessionUser));
    } catch (e) {
      console.error(e);
    }
    setIsAuthModalOpen(false);
    showToast(`Welcome back, ${sessionUser.name}!`);
    return { ok: true };
  };

  const register = async (name, email, password) => {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');

    if (!cleanName || !cleanEmail || !cleanPass) {
      return { ok: false, error: 'Please fill in your name, email, and password.' };
    }
    if (cleanPass.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const localCustomers = getLocalCustomers();
    const existingRemote = await getCustomerFromFirestore(cleanEmail);
    if (existingRemote || localCustomers[cleanEmail]) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }

    const passwordHash = await hashPassword(cleanPass);
    const customerRecord = {
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      phone: '',
      tier: 'Botanical Member',
      createdAt: new Date().toISOString()
    };

    saveLocalCustomer(customerRecord);
    await saveCustomerToFirestore(customerRecord);

    const sessionUser = {
      name: customerRecord.name,
      email: customerRecord.email,
      phone: '',
      tier: customerRecord.tier
    };
    setUser(sessionUser);
    try {
      localStorage.setItem('swaraj_user_v1', JSON.stringify(sessionUser));
    } catch (e) {
      console.error(e);
    }
    setIsAuthModalOpen(false);
    showToast(`Welcome to Swaraj Florist, ${sessionUser.name}!`);
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('swaraj_user_v1');
      localStorage.removeItem('swaraj_user_session');
      localStorage.removeItem('magnolia_user');
    } catch (e) {
      console.error(e);
    }
    showToast('You have signed out.');
  };

  const openAuthModal = (mode = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // Sync Cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('swaraj_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // Sync Wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('swaraj_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  // Sync Orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('swaraj_orders_v2', JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  }, [orders]);

  // Sync Branch selection to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('swaraj_branch', selectedBranch);
    } catch (e) {
      console.error(e);
    }
  }, [selectedBranch]);

  const switchBranch = (branchInput, { silent = false } = {}) => {
    const nextId = normalizeBranchId(branchInput);
    if (nextId === selectedBranch) return nextId;
    setSelectedBranch(nextId);
    setQuickViewProduct(null);

    const nextBranch = BRANCHES[nextId];
    // Notify if cart has items unavailable in the newly chosen studio
    const unavailable = cart.filter((item) => {
      const source = allProducts.find((p) => p.id === item.id);
      return source && !isProductAvailableInBranch(source, nextId);
    });

    if (!silent) {
      if (unavailable.length > 0) {
        showToast(
          `Welcome to Swaraj Florist — ${nextBranch.label}! Note: ${unavailable.length} item(s) in bag are from our other store.`,
          'info'
        );
      } else {
        showToast(`Welcome to Swaraj Florist — ${nextBranch.label}!`);
      }
    }
    return nextId;
  };

  // Toast auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  // Add to cart helper
  const addToCart = (product, quantity = 1, customOptions = null) => {
    if (!isProductAvailableInBranch(product, selectedBranch)) {
      showToast('This arrangement is unavailable at the selected store.', 'error');
      return;
    }
    setCart((prevCart) => {
      // If it's a customized bouquet or has unique customOptions, give it a unique cart key
      const cartKey = customOptions ? `${product.id}-${Date.now()}` : product.id;
      const existingIndex = prevCart.findIndex((item) => item.cartKey === cartKey);

      let updated;
      if (existingIndex > -1 && !customOptions) {
        updated = [...prevCart];
        updated[existingIndex] = { ...updated[existingIndex], quantity: updated[existingIndex].quantity + quantity };
      } else {
        const itemPrice = customOptions?.calculatedPrice || product.price;
        const newItem = {
          cartKey,
          id: product.id,
          name: customOptions?.customName || product.name,
          price: itemPrice,
          originalPrice: product.originalPrice || itemPrice,
          image: customOptions?.previewImage || product.images[0],
          quantity,
          customOptions,
          category: product.category
        };
        updated = [newItem, ...prevCart];
      }
      return updated;
    });

    showToast(`Added "${product.name}" to your shopping bag.`);
    setIsCartOpen(true);
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
    showToast('Item removed from shopping bag.', 'info');
  };

  const updateCartQuantity = (cartKey, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartKey);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.cartKey === cartKey ? { ...item, quantity: newQty } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist toggle
  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const prod = products.find((p) => p.id === productId);
      if (exists) {
        showToast(`Removed from your wishlist.`, 'info');
        return prev.filter((id) => id !== productId);
      } else {
        showToast(`Saved to your floral wishlist!`, 'success');
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  // Sync Admin-editable data to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('swaraj_products_v7', JSON.stringify(allProducts));
    } catch (e) {
      console.error(e);
    }
  }, [allProducts]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_categories_v3', JSON.stringify(allCategories));
    } catch (e) {
      console.error(e);
    }
  }, [allCategories]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_subcategories_v2', JSON.stringify(allSubcategories));
    } catch (e) {
      console.error(e);
    }
  }, [allSubcategories]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_occasions_v1', JSON.stringify(allOccasions));
    } catch (e) {
      console.error(e);
    }
  }, [allOccasions]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_landing_config_v3', JSON.stringify(landingConfig));
    } catch (e) {
      console.error(e);
    }
  }, [landingConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_about_config_v1', JSON.stringify(aboutConfig));
    } catch (e) {
      console.error(e);
    }
  }, [aboutConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_inquiries_v2', JSON.stringify(inquiries));
    } catch (e) {
      console.error(e);
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_subscribers', JSON.stringify(subscribers));
    } catch (e) {
      console.error(e);
    }
  }, [subscribers]);

  useEffect(() => {
    try {
      localStorage.setItem('swaraj_coupons', JSON.stringify(couponsCatalog));
    } catch (e) {
      console.error(e);
    }
  }, [couponsCatalog]);

  // Keep Admin & Storefront tabs live-synced via storage & window focus events
  useEffect(() => {
    const readJson = (key) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };

    const syncKey = (key) => {
      if (key === 'swaraj_inquiries_v2') {
        const data = readJson(key);
        if (Array.isArray(data)) setInquiries(data);
      } else if (key === 'swaraj_orders_v2') {
        const data = readJson(key);
        if (Array.isArray(data)) setOrders(data);
      } else if (key === 'swaraj_subscribers') {
        const data = readJson(key);
        if (Array.isArray(data)) setSubscribers(data);
      } else if (key === 'swaraj_coupons') {
        const data = readJson(key);
        if (Array.isArray(data)) setCouponsCatalog(data);
      } else if (key === 'swaraj_products_v5') {
        const data = readJson(key);
        if (Array.isArray(data)) {
          const deletedSet = getDeletedIds();
          setAllProducts(upgradeProducts(data).filter((product) => !deletedSet.has(product.id)));
        }
      } else if (key === 'swaraj_categories_v3') {
        const data = readJson(key);
        if (Array.isArray(data) && data.some((category) => category?.slug === 'for-someone-special')) {
          setAllCategories(
            includeWeddingCategory(
              data.map((category) =>
                category?.id === 'anniversary' && category?.name === 'Anniversary'
                  ? { ...category, name: 'Anniversary' }
                  : category
              )
            )
          );
        } else {
          setAllCategories(categoriesData);
        }
      } else if (key === 'swaraj_subcategories_v2') {
        setAllSubcategories(subcategoriesData);
      } else if (key === 'swaraj_occasions_v1') {
        const data = readJson(key);
        if (Array.isArray(data) && data.length > 0) setAllOccasions(data);
      } else if (key === 'swaraj_landing_config_v3') {
        const data = readJson(key);
        if (data && typeof data === 'object') {
          setLandingConfig({
            ...DEFAULT_LANDING_CONFIG,
            ...data,
            branches: {
              goa: { ...DEFAULT_LANDING_CONFIG.branches.goa, ...(data.branches?.goa || {}) },
              sangli: { ...DEFAULT_LANDING_CONFIG.branches.sangli, ...(data.branches?.sangli || {}) }
            }
          });
        }
      } else if (key === 'swaraj_about_config_v1') {
        const data = readJson(key);
        if (data && typeof data === 'object') setAboutConfig({ ...DEFAULT_ABOUT_CONFIG, ...data });
      }
    };

    const handleStorage = (e) => {
      if (e.key) syncKey(e.key);
    };

    const handleFocusSync = () => {
      syncKey('swaraj_inquiries_v2');
      syncKey('swaraj_orders_v2');
      syncKey('swaraj_subscribers');
      syncKey('swaraj_coupons');
      syncKey('swaraj_categories_v3');
      syncKey('swaraj_subcategories_v2');
      syncKey('swaraj_occasions_v1');
      syncKey('swaraj_landing_config_v3');
      syncKey('swaraj_about_config_v1');
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocusSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocusSync);
    };
  }, []);

  // Firebase Firestore Real-Time Sync:
  // - `store/{mainCategory}/subcategories/{subCategory}/products/{productId}`
  // - `siteConfig/public`, `orders`, `inquiries`, `subscribers`
  const STORE_SCHEMA_VERSION = 5;
  const firestoreBootstrappedRef = useRef(false);
  const hierarchyBootstrappedRef = useRef(false);
  const adminUserRef = useRef(adminUser);
  adminUserRef.current = adminUser;

  const writeLocal = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const unsubSiteConfig = subscribeSiteConfig(async (data) => {
      if (!data || data.schemaVersion !== STORE_SCHEMA_VERSION) {
        if (adminUserRef.current?.role !== 'branch_admin') return;
        if (!firestoreBootstrappedRef.current) {
          firestoreBootstrappedRef.current = true;
          const legacy = await getLegacyPublicStoreOnce();

          const customRemoteCats = Array.isArray(legacy?.categories)
            ? legacy.categories.filter((c) => c?.isCustomAdded && !allCategories.some((lc) => lc.slug === c.slug))
            : [];
          const mergedCats = [...allCategories, ...customRemoteCats];
          if (customRemoteCats.length > 0) setAllCategories(mergedCats);

          const customRemoteOccs = Array.isArray(legacy?.occasions)
            ? legacy.occasions.filter((o) => o?.isCustomAdded && !allOccasions.some((lo) => lo.slug === o.slug))
            : [];
          const mergedOccs = [...allOccasions, ...customRemoteOccs];
          if (customRemoteOccs.length > 0) setAllOccasions(mergedOccs);

          const deletedSet = getDeletedIds();
          const customRemoteProds = Array.isArray(legacy?.products)
            ? legacy.products.filter(
                (p) => p?.isCustomAdded && !deletedSet.has(p.id) && !allProducts.some((lp) => lp.id === p.id)
              )
            : [];
          const mergedProds = [...customRemoteProds, ...allProducts];
          if (customRemoteProds.length > 0) setAllProducts(mergedProds);

          await saveSiteConfigFields({
            schemaVersion: STORE_SCHEMA_VERSION,
            occasions: mergedOccs,
            landingConfig: data?.landingConfig || legacy?.landingConfig || landingConfig,
            aboutConfig: data?.aboutConfig || legacy?.aboutConfig || aboutConfig,
            coupons:
              Array.isArray(data?.coupons) && data.coupons.length > 0
                ? data.coupons
                : Array.isArray(legacy?.coupons) && legacy.coupons.length > 0
                ? legacy.coupons
                : couponsCatalog
          });

          await syncFullStoreHierarchy({
            categories: mergedCats,
            subcategories: allSubcategories
          });
          hierarchyBootstrappedRef.current = true;

          if (legacy && (!Array.isArray(legacy.products) || legacy.products.length === 0)) {
            await deleteLegacyPublicStoreDoc();
          }
        }
        return;
      }

      const missing = {};
      if (Array.isArray(data.occasions) && data.occasions.length > 0) {
        setAllOccasions(data.occasions);
      } else {
        missing.occasions = allOccasions;
      }

      if (data.landingConfig && typeof data.landingConfig === 'object' && Date.now() - lastLandingSaveRef.current > 4000) {
        const goaCols = data.landingConfig.branches?.goa?.collections;
        const sangliCols = data.landingConfig.branches?.sangli?.collections;
        setLandingConfig({
          ...DEFAULT_LANDING_CONFIG,
          ...data.landingConfig,
          branches: {
            goa: {
              ...DEFAULT_LANDING_CONFIG.branches.goa,
              ...(data.landingConfig.branches?.goa || {}),
              collections: Array.isArray(goaCols) ? goaCols : DEFAULT_LANDING_CONFIG.branches.goa.collections
            },
            sangli: {
              ...DEFAULT_LANDING_CONFIG.branches.sangli,
              ...(data.landingConfig.branches?.sangli || {}),
              collections: Array.isArray(sangliCols) ? sangliCols : DEFAULT_LANDING_CONFIG.branches.sangli.collections
            }
          }
        });
      } else {
        missing.landingConfig = landingConfig;
      }

      if (Array.isArray(data.deletedProductIds)) {
        const deletedSet = new Set(data.deletedProductIds);
        persistDeletedProductIdsLocally([...deletedSet]);
        if (deletedSet.size > 0) {
          setAllProducts((prev) => prev.filter((p) => !deletedSet.has(p.id)));
        }
      }

      if (data.aboutConfig && typeof data.aboutConfig === 'object') {
        setAboutConfig({ ...DEFAULT_ABOUT_CONFIG, ...data.aboutConfig });
      } else {
        missing.aboutConfig = aboutConfig;
      }

      if (Array.isArray(data.coupons) && data.coupons.length > 0) {
        setCouponsCatalog(data.coupons);
      } else {
        missing.coupons = couponsCatalog;
      }

      if (!firestoreBootstrappedRef.current && Object.keys(missing).length > 0) {
        if (adminUserRef.current?.role === 'branch_admin') {
          firestoreBootstrappedRef.current = true;
          saveSiteConfigFields(missing);
        }
      } else {
        firestoreBootstrappedRef.current = true;
      }
    });

    const unsubHierarchy = subscribeStoreHierarchy({
      onCategories: (remoteCats) => {
        const cleanCats = remoteCats.filter((c) => c.slug !== 'event-flowers' && c.slug !== 'wedding-flowers');
        const hasNewSchema = cleanCats.some((c) => c.slug === 'for-someone-special');
        if (cleanCats.length > 0 && hasNewSchema) {
          hierarchyBootstrappedRef.current = true;
          const categoriesWithWedding = includeWeddingCategory(cleanCats);
          setAllCategories(categoriesWithWedding);
          writeLocal('swaraj_categories_v3', categoriesWithWedding);
        } else if (!hierarchyBootstrappedRef.current) {
          hierarchyBootstrappedRef.current = true;
          setAllCategories(categoriesData);
        }
      },
      onSubcategories: (remoteSubs) => {
        if (remoteSubs.length > 0) {
          const upgraded = upgradeSubcategories(remoteSubs);
          setAllSubcategories(upgraded);
          writeLocal('swaraj_subcategories_v2', upgraded);
        }
      },
      onProducts: (remoteProds) => {
        const deletedSet = getDeletedIds();
        const customOnly = remoteProds.filter(
          (p) =>
            (p.isCustomAdded || p.catalogRevision) &&
            p.category !== 'event-flowers'
        );
        const merged = upgradeProducts(customOnly).filter((p) => !deletedSet.has(p.id));
        setAllProducts(merged);
        writeLocal('swaraj_products_v7', merged);
      }
    });

    return () => {
      unsubSiteConfig();
      unsubHierarchy();
    };
    // Reconnect on branch claim so admin-only legacy initialization can run after login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminUser?.branch]);

  useEffect(() => {
    const branch = adminUser?.branch;
    if (!branch) {
      setOrders([]);
      setInquiries([]);
      setSubscribers([]);
      return undefined;
    }

    setOrders((prev) => prev.filter((order) => (order.branch || 'goa') === branch));
    setInquiries((prev) => prev.filter((inquiry) => (inquiry.branch || 'goa') === branch));

    const unsubscribeOrders = subscribeOrders(branch, setOrders);
    const unsubscribeInquiries = subscribeInquiries(branch, setInquiries);
    const unsubscribeSubscribers = subscribeSubscribers(setSubscribers);
    return () => {
      unsubscribeOrders();
      unsubscribeInquiries();
      unsubscribeSubscribers();
    };
  }, [adminUser?.branch]);

  // Apply Coupon Logic (reads dynamic couponsCatalog)
  const applyCoupon = (code) => {
    setCouponError('');
    const cleanCode = code.trim().toUpperCase();
    const matched = couponsCatalog.find((c) => c.code === cleanCode && c.active);
    if (!matched) {
      const activeList = couponsCatalog.filter((c) => c.active).map((c) => c.code).join(', ');
      setCouponError(`Invalid or paused promo code. Try ${activeList || 'BLOOM10'}`);
      return false;
    }

    if (matched.type === 'percent') {
      setCoupon({ code: matched.code, discountPercent: Number(matched.value), label: matched.label });
    } else if (matched.type === 'flat') {
      setCoupon({ code: matched.code, discountAmount: Number(matched.value), label: matched.label });
    } else {
      setCoupon({ code: matched.code, freeShipping: true, label: matched.label });
    }
    showToast(`Promo code ${matched.code} applied: ${matched.label}!`);
    return true;
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError('');
    showToast('Promo code removed.', 'info');
  };

  // Cart Calculations (branch-aware delivery fee & threshold)
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const FREE_SHIPPING_THRESHOLD = activeBranch.freeShippingThreshold;
  const isEligibleForFreeShipping = cartSubtotal >= FREE_SHIPPING_THRESHOLD || coupon?.freeShipping;
  const shippingFee = 0;

  let discountAmount = 0;
  if (coupon?.discountPercent) {
    discountAmount = Math.round((cartSubtotal * coupon.discountPercent) / 100);
  } else if (coupon?.discountAmount) {
    discountAmount = Math.min(coupon.discountAmount, cartSubtotal);
  }

  const cartTotal = Math.max(0, cartSubtotal - discountAmount + shippingFee);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const freeShippingProgress = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  // Create demo order tagged with fulfillment branch
  const createOrder = (orderPayload) => {
    if (!user) {
      throw new Error('Please sign in before placing your order.');
    }
    const orderItems = Array.isArray(orderPayload?.items) && orderPayload.items.length > 0 ? orderPayload.items : cart;
    if (orderItems.length === 0) {
      throw new Error('Your shopping bag is empty.');
    }
    const requiredShippingFields = ['fullName', 'phone', 'addressLine'];
    if (
      requiredShippingFields.some(
        (field) => typeof orderPayload?.shippingAddress?.[field] !== 'string' || !orderPayload.shippingAddress[field].trim()
      )
    ) {
      throw new Error('Please provide all required delivery details before placing your order.');
    }

    const branchId = normalizeBranchId(orderPayload?.branch || selectedBranch);
    const unavailable = orderItems.find(item =>
      !isProductAvailableInBranch(allProducts.find(product => product.id === item.id) || item, branchId)
    );
    if (unavailable) throw new Error(unavailable.name + ' is unavailable at the ' + BRANCHES[branchId].label + '. Please update your bag or delivery store.');
    const branchInfo = BRANCHES[branchId];
    const orderId = `SF-${branchId.toUpperCase().slice(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const isDirectBuyNow = Array.isArray(orderPayload?.items) && orderPayload.items.length > 0;
    const computedSubtotal = isDirectBuyNow
      ? orderItems.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1), 0)
      : cartSubtotal;
    const computedDelivery = orderItems.reduce((sum, it) => sum + Number(it.deliveryCharges || 0) * Number(it.quantity || 1), 0);
    const computedTotal = (isDirectBuyNow ? computedSubtotal : cartTotal) + computedDelivery;
    const newOrder = {
      id: orderId,
      date: new Date().toISOString(),
      status: 'Confirmed',
      branch: branchId,
      branchName: branchInfo.label,
      items: [...orderItems],
      subtotal: computedSubtotal,
      deliveryFee: computedDelivery,
      discount: isDirectBuyNow ? 0 : discountAmount,
      couponCode: isDirectBuyNow ? null : coupon?.code || null,
      total: computedTotal,
      ...orderPayload
    };

    setOrders((prev) => {
      const next = [newOrder, ...prev];
      try {
        localStorage.setItem('swaraj_orders_v2', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
    saveOrderToFirestore(newOrder);
    clearCart();
    setCoupon(null);
    return newOrder;
  };

  const recordVerifiedOrder = (order, { preserveCart = false } = {}) => {
    if (!order?.id || order.status !== 'Confirmed' || !String(order.paymentMethod || '').startsWith('Razorpay')) {
      throw new Error('The payment has not been verified. Please contact support before retrying.');
    }

    setOrders((prev) => {
      const next = [order, ...prev.filter((existing) => existing.id !== order.id)];
      try {
        localStorage.setItem('swaraj_orders_v2', JSON.stringify(next));
      } catch (error) {
        console.error('Unable to cache verified order locally:', error);
      }
      return next;
    });
    if (!preserveCart) {
      clearCart();
      setCoupon(null);
    }
    return order;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    const target = orders.find((order) => order.id === orderId);
    if (!adminUser?.branch || !target || (target.branch || 'goa') !== adminUser.branch) {
      showToast('You can only manage orders for your assigned branch.', 'error');
      return false;
    }
    setOrders((prev) => {
      const next = prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order));
      try {
        localStorage.setItem('swaraj_orders_v2', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
    updateOrderStatusInFirestore(orderId, newStatus);
    showToast(`Order ${orderId} status updated to "${newStatus}".`);
  };

  const deleteOrder = (orderId) => {
    const target = orders.find((order) => order.id === orderId);
    if (!adminUser?.branch || !target || (target.branch || 'goa') !== adminUser.branch) {
      showToast('You can only manage orders for your assigned branch.', 'error');
      return false;
    }
    setOrders((prev) => {
      const next = prev.filter((order) => order.id !== orderId);
      try {
        localStorage.setItem('swaraj_orders_v2', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
    deleteOrderFromFirestore(orderId);
    showToast(`Order ${orderId} removed.`, 'info');
  };

  // --- Admin Auth Actions ---
  const adminLogin = async (email, password) => {
    const cleanEmail = String(email || '').trim();
    const cleanPass = String(password || '');

    if (!cleanEmail || !cleanPass) {
      return { ok: false, error: 'Please enter admin email and password.' };
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
      const fbUser = cred.user;
      const token = await getIdTokenResult(fbUser, true);
      const branch = token.claims.branch;
      if (
        token.claims.admin !== true ||
        token.claims.role !== 'branch_admin' ||
        !Object.prototype.hasOwnProperty.call(BRANCHES, branch)
      ) {
        await signOut(auth);
        setAdminUser(null);
        return { ok: false, error: 'This account has no assigned branch admin access.' };
      }

      const session = {
        name: fbUser.displayName || `${BRANCHES[branch].name} Branch Admin`,
        email: fbUser.email || cleanEmail,
        photoURL: fbUser.photoURL || '',
        uid: fbUser.uid,
        provider: 'firebase',
        role: 'branch_admin',
        branch
      };
      setAdminUser(session);
      showToast(`Signed in as ${session.email}`);
      return { ok: true };
    } catch (error) {
      const code = error?.code || '';
      const msg =
        code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found'
          ? 'Invalid admin email or password.'
          : error?.message || 'Invalid admin email or password.';
      return { ok: false, error: msg };
    }
  };

  const adminLoginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const gUser = result.user;
      const token = await getIdTokenResult(gUser, true);
      const branch = token.claims.branch;
      if (
        token.claims.admin !== true ||
        token.claims.role !== 'branch_admin' ||
        !Object.prototype.hasOwnProperty.call(BRANCHES, branch)
      ) {
        await signOut(auth);
        setAdminUser(null);
        return { ok: false, error: 'This account has no assigned branch admin access.' };
      }

      const session = {
        name: gUser.displayName || `${BRANCHES[branch].name} Branch Admin`,
        email: gUser.email || '',
        photoURL: gUser.photoURL || '',
        uid: gUser.uid,
        provider: 'google',
        role: 'branch_admin',
        branch
      };
      setAdminUser(session);
      showToast(`Signed in as ${session.email}`);
      return { ok: true };
    } catch (err) {
      const msg =
        err?.code === 'auth/popup-closed-by-user'
          ? 'Google sign-in popup was closed.'
          : err?.message || 'Google sign-in failed.';
      return { ok: false, error: msg };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const gUser = result.user;
      const profile = {
        uid: gUser.uid,
        name: gUser.displayName || gUser.email?.split('@')[0] || 'Botanical Patron',
        email: gUser.email || '',
        phone: gUser.phoneNumber || '',
        tier: 'Botanical Patron',
        photoURL: gUser.photoURL || '',
        provider: 'google'
      };
      setUser(profile);
      try {
        localStorage.setItem('swaraj_user_v1', JSON.stringify(profile));
        localStorage.removeItem('swaraj_user_session');
      } catch (e) {
        console.error(e);
      }
      showToast(`Welcome, ${profile.name}!`);
      return { ok: true };
    } catch (err) {
      const msg =
        err?.code === 'auth/popup-closed-by-user'
          ? 'Google sign-in popup was closed.'
          : err?.message || 'Google sign-in failed.';
      return { ok: false, error: msg };
    }
  };

  const adminLogout = () => {
    setAdminUser(null);
    signOut(auth).catch((error) => console.error('Firebase admin sign-out failed:', error));
    showToast('Signed out of Admin Panel.', 'info');
  };

  // --- Website Inquiries Actions ---
  const addInquiry = (payload) => {
    const branchId = normalizeBranchId(payload?.branch || selectedBranch);
    const newInquiry = {
      id: `INQ-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      branch: branchId,
      name: payload?.name || 'Guest Visitor',
      email: payload?.email || '',
      phone: payload?.phone || '',
      occasion: payload?.occasion || 'General Inquiry',
      message: payload?.message || '',
      status: 'New',
      source: payload?.source || 'Website Contact Form'
    };
    setInquiries((prev) => {
      const next = [newInquiry, ...prev];
      try {
        localStorage.setItem('swaraj_inquiries_v2', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
    saveInquiryToFirestore(newInquiry);
    return newInquiry;
  };

  const updateInquiryStatus = (id, status) => {
    const target = inquiries.find((inquiry) => inquiry.id === id);
    if (!adminUser?.branch || !target || (target.branch || 'goa') !== adminUser.branch) {
      showToast('You can only manage inquiries for your assigned branch.', 'error');
      return false;
    }
    setInquiries((prev) => {
      const next = prev.map((inq) => (inq.id === id ? { ...inq, status } : inq));
      try {
        localStorage.setItem('swaraj_inquiries_v2', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
    updateInquiryStatusInFirestore(id, status);
    showToast(`Inquiry ${id} marked as "${status}".`);
  };

  const deleteInquiry = (id) => {
    const target = inquiries.find((inquiry) => inquiry.id === id);
    if (!adminUser?.branch || !target || (target.branch || 'goa') !== adminUser.branch) {
      showToast('You can only manage inquiries for your assigned branch.', 'error');
      return false;
    }
    setInquiries((prev) => {
      const next = prev.filter((inq) => inq.id !== id);
      try {
        localStorage.setItem('swaraj_inquiries_v2', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
    deleteInquiryFromFirestore(id);
    showToast('Inquiry removed.', 'info');
  };

  // --- Landing Page CMS Actions ---
  const lastLandingSaveRef = React.useRef(0);

  const updateLandingConfig = async (updates) => {
    const branch = adminUser?.branch;
    if (!branch) {
      showToast('A verified branch admin account is required to publish landing page changes.', 'error');
      return false;
    }
    lastLandingSaveRef.current = Date.now();
    const next = {
      ...landingConfig,
      ...updates,
      branches: {
        ...(landingConfig.branches || {}),
        [branch]: {
          ...(landingConfig.branches?.[branch] || {}),
          ...(updates.branches?.[branch] || {})
        }
      }
    };
    setLandingConfig(next);
    writeLocal('swaraj_landing_config_v3', next);
    const saved = await saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, landingConfig: next });
    showToast(
      saved
        ? 'Landing page changes published live!'
        : 'Landing page changes are saved on this device but could not be published. Check your connection and Firestore access.',
      saved ? 'success' : 'error'
    );
    return saved;
  };

  const resetLandingConfig = async () => {
    const branch = adminUser?.branch;
    if (!branch) {
      showToast('A verified branch admin account is required to reset landing page content.', 'error');
      return false;
    }
    lastLandingSaveRef.current = Date.now();
    const next = {
      ...landingConfig,
      branches: {
        ...(landingConfig.branches || {}),
        [branch]: DEFAULT_LANDING_CONFIG.branches[branch]
      }
    };
    setLandingConfig(next);
    writeLocal('swaraj_landing_config_v3', next);
    const saved = await saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, landingConfig: next });
    showToast(
      saved
        ? 'Landing page restored to studio defaults.'
        : 'Defaults are saved on this device but could not be published. Check your connection and Firestore access.',
      saved ? 'info' : 'error'
    );
    return saved;
  };

  // --- About Page CMS Actions ---
  const updateAboutConfig = (updates) => {
    const next = { ...aboutConfig, ...updates };
    setAboutConfig(next);
    writeLocal('swaraj_about_config_v1', next);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, aboutConfig: next });
    showToast('About page changes published live!');
  };

  const resetAboutConfig = () => {
    setAboutConfig(DEFAULT_ABOUT_CONFIG);
    writeLocal('swaraj_about_config_v1', DEFAULT_ABOUT_CONFIG);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, aboutConfig: DEFAULT_ABOUT_CONFIG });
    showToast('About page restored to studio defaults.', 'info');
  };

  // --- Main Categories CRUD Actions (`store/{mainCategory}`) ---
  const addCategory = (catInput) => {
    const cleanName = String(catInput?.name || '').trim();
    if (!cleanName) return null;
    const rawSlug =
      String(catInput?.slug || cleanName)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `category-${Date.now()}`;
    if (allCategories.some((c) => c.slug === rawSlug || c.id === rawSlug)) {
      showToast(`Category "${cleanName}" already exists.`, 'info');
      return null;
    }
    const newCat = {
      id: rawSlug,
      name: cleanName,
      slug: rawSlug,
      subtitle: catInput?.subtitle?.trim() || 'Curated Studio Blooms',
      flowerType: catInput?.flowerType?.trim() || cleanName,
      branches: catInput?.branches?.length ? catInput.branches : ['goa', 'sangli'],
      itemCount: 0,
      image: catInput?.image?.trim() || '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg',
      description: catInput?.description?.trim() || `Handcrafted ${cleanName.toLowerCase()} from Swaraj Florist studio.`,
      isCustomAdded: true
    };
    const next = [...allCategories, newCat];
    setAllCategories(next);
    writeLocal('swaraj_categories_v3', next);
    saveMainCategoryToFirestore(newCat);
    showToast(`Main category "${newCat.name}" added!`);
    return newCat;
  };

  const updateCategory = async (categoryId, patch, branchId = null) => {
    let updatedCat = null;
    const next = allCategories.map((cat) => {
      if (cat.id === categoryId) {
        if (branchId && (branchId === 'goa' || branchId === 'sangli')) {
          const prevOverrides = cat.branchOverrides || {};
          const nextBranchOverride = { ...(prevOverrides[branchId] || {}), ...patch };
          updatedCat = {
            ...cat,
            branchOverrides: { ...prevOverrides, [branchId]: nextBranchOverride },
            catalogRevision: true
          };
        } else {
          updatedCat = { ...cat, ...patch, catalogRevision: true };
        }
        return updatedCat;
      }
      return cat;
    });

    if (!updatedCat) return false;

    setAllCategories(next);
    writeLocal('swaraj_categories_v3', next);
    const saved = await saveMainCategoryToFirestore(updatedCat);
    if (!saved) {
      showToast('Category could not be published. Check your connection and Firestore access.', 'error');
      return false;
    }

    showToast('Main category updated!');
    return true;
  };

  const deleteCategory = (categoryId) => {
    const target = allCategories.find((c) => c.id === categoryId);
    const slug = target?.slug || categoryId;
    const relatedSubs = allSubcategories.filter((s) => s.mainCategory === slug);
    const relatedProds = allProducts.filter((p) => p.category === slug);
    if (relatedProds.length > 0) {
      showToast('Reassign or delete this branch’s flowers before removing the shared category.', 'error');
      return false;
    }
    const next = allCategories.filter((cat) => cat.id !== categoryId);
    setAllCategories(next);
    writeLocal('swaraj_categories_v3', next);
    deleteMainCategoryFromFirestore(slug, relatedSubs, relatedProds);
    showToast('Main category removed.', 'info');
    return true;
  };

  const resetCategories = () => {
    setAllCategories(categoriesData);
    writeLocal('swaraj_categories_v3', categoriesData);
    syncFullStoreHierarchy({
      categories: categoriesData,
      subcategories: allSubcategories
    });
    showToast('Main categories restored to studio defaults.', 'info');
  };

  // --- Sub-Categories CRUD Actions (`store/{mainCategory}/subcategories/{subCategory}`) ---
  const addSubcategory = (subInput) => {
    const cleanName = String(subInput?.name || '').trim();
    if (!cleanName) return null;
    const mainCategory = subInput?.mainCategory || allCategories[0]?.slug || 'event-flowers';
    const rawSlug =
      String(subInput?.slug || cleanName)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `sub-${Date.now()}`;
    if (allSubcategories.some((s) => s.slug === rawSlug && s.mainCategory === mainCategory)) {
      showToast(`Sub-category "${cleanName}" already exists under this main category.`, 'info');
      return null;
    }
    const newSub = {
      id: rawSlug,
      name: cleanName,
      slug: rawSlug,
      mainCategory,
      subtitle: subInput?.subtitle?.trim() || 'Curated Floral Collection',
      flowerType: subInput?.flowerType?.trim() || cleanName,
      branches: subInput?.branches?.length ? subInput.branches : ['goa', 'sangli'],
      image: subInput?.image?.trim() || '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg',
      description: subInput?.description?.trim() || `Handcrafted ${cleanName.toLowerCase()} blooms.`,
      isCustomAdded: true
    };
    const next = [...allSubcategories, newSub];
    setAllSubcategories(next);
    writeLocal('swaraj_subcategories_v2', next);
    saveSubcategoryToFirestore(newSub, mainCategory);
    showToast(`Sub-category "${newSub.name}" added!`);
    return newSub;
  };

  const updateSubcategory = (subId, patch) => {
    const oldSub = allSubcategories.find((s) => s.id === subId || s.slug === subId);
    let updatedSub = null;
    const next = allSubcategories.map((sub) => {
      if (sub.id === subId || sub.slug === subId) {
        updatedSub = { ...sub, ...patch, catalogRevision: true };
        return updatedSub;
      }
      return sub;
    });
    const movedProds =
      oldSub && updatedSub && oldSub.mainCategory !== updatedSub.mainCategory
        ? allProducts
            .filter((p) => (p.collection || p.subcategory) === oldSub.slug && p.category === oldSub.mainCategory)
            .map((p) => ({ ...p, category: updatedSub.mainCategory }))
        : [];
    if (movedProds.some((product) => product.ownerBranch !== adminUser?.branch)) {
      showToast('This shared sub-category contains flowers owned by another branch and cannot be moved.', 'error');
      return;
    }
    setAllSubcategories(next);
    writeLocal('swaraj_subcategories_v2', next);
    if (updatedSub) {
      if (oldSub && oldSub.mainCategory !== updatedSub.mainCategory) {
        if (movedProds.length > 0) {
          const updatedProducts = allProducts.map((p) => {
            const match = movedProds.find((mp) => mp.id === p.id);
            return match || p;
          });
          setAllProducts(updatedProducts);
          writeLocal('swaraj_products_v5', updatedProducts);
        }
        deleteSubcategoryFromFirestore(oldSub.mainCategory, oldSub.slug, movedProds, oldSub.legacySlug).then(() => {
          saveSubcategoryToFirestore(updatedSub, updatedSub.mainCategory);
          movedProds.forEach((mp) => saveProductToHierarchy(mp));
        });
      } else {
        saveSubcategoryToFirestore(updatedSub, updatedSub.mainCategory);
      }
    }
    showToast('Sub-category updated!');
  };

  const deleteSubcategory = (subId) => {
    const target = allSubcategories.find((s) => s.id === subId || s.slug === subId);
    const relatedProds = target
      ? allProducts.filter((p) => (p.collection || p.subcategory) === target.slug && p.category === target.mainCategory)
      : [];
    if (relatedProds.length > 0) {
      showToast('Reassign or delete this branch’s flowers before removing the shared sub-category.', 'error');
      return false;
    }
    const next = allSubcategories.filter((s) => s.id !== subId && s.slug !== subId);
    setAllSubcategories(next);
    writeLocal('swaraj_subcategories_v2', next);
    if (target) {
      deleteSubcategoryFromFirestore(target.mainCategory, target.slug, relatedProds, target.legacySlug);
    }
    showToast('Sub-category removed.', 'info');
    return true;
  };

  const resetSubcategories = () => {
    setAllSubcategories(subcategoriesData);
    writeLocal('swaraj_subcategories_v2', subcategoriesData);
    syncFullStoreHierarchy({
      categories: allCategories,
      subcategories: subcategoriesData
    });
    showToast('Sub-categories restored to studio defaults.', 'info');
  };

  // --- Occasions CRUD Actions ---
  const addOccasion = (occInput) => {
    const cleanName = String(occInput?.name || '').trim();
    if (!cleanName) return null;
    const rawSlug =
      String(occInput?.slug || cleanName)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `occasion-${Date.now()}`;
    if (allOccasions.some((o) => o.slug === rawSlug || o.id === rawSlug)) {
      showToast(`Occasion "${cleanName}" already exists.`, 'info');
      return null;
    }
    const newOcc = {
      id: rawSlug,
      name: cleanName,
      slug: rawSlug,
      tagline: occInput?.tagline?.trim() || `Curated Blooms for ${cleanName}`,
      image: occInput?.image?.trim() || '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg',
      size: occInput?.size || 'medium',
      isCustomAdded: true
    };
    const next = [...allOccasions, newOcc];
    setAllOccasions(next);
    writeLocal('swaraj_occasions_v1', next);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, occasions: next });
    showToast(`Occasion "${newOcc.name}" added!`);
    return newOcc;
  };

  const updateOccasion = (occasionId, patch) => {
    const next = allOccasions.map((occ) => (occ.id === occasionId ? { ...occ, ...patch } : occ));
    setAllOccasions(next);
    writeLocal('swaraj_occasions_v1', next);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, occasions: next });
    showToast('Occasion updated!');
  };

  const deleteOccasion = (occasionId) => {
    const next = allOccasions.filter((occ) => occ.id !== occasionId);
    setAllOccasions(next);
    writeLocal('swaraj_occasions_v1', next);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, occasions: next });
    showToast('Occasion removed.', 'info');
  };

  const resetOccasions = () => {
    setAllOccasions(occasionsData);
    writeLocal('swaraj_occasions_v1', occasionsData);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, occasions: occasionsData });
    showToast('Occasions restored to studio defaults.', 'info');
  };

  // --- Catalog CRUD Actions (`store/{mainCategory}/subcategories/{subCategory}/products/{productId}`) ---
  const addProduct = (productInput) => {
    const ownerBranch = adminUser?.branch;
    if (!ownerBranch) {
      showToast('A verified branch admin account is required to add flowers.', 'error');
      return null;
    }
    const priceNum = Math.max(1, Number(productInput.price) || 1999);
    const origNum = Number(productInput.originalPrice) || Math.round(priceNum * 1.15);
    const slugId = `custom-${Date.now()}`;
    const imgUrl = productInput.image?.trim() || productInput.images?.[0] || '/images/flowers/rose-bouquets/red-velvet-roses-1.jpg';
    const mainCategory = productInput.category || allCategories[0]?.slug || 'event-flowers';
    const subCategory =
      productInput.collection ||
      productInput.subcategory ||
      allSubcategories.find((s) => s.mainCategory === mainCategory)?.slug ||
      mainCategory;
    const newProd = {
      id: slugId,
      name: productInput.name.trim(),
      category: mainCategory,
      collection: subCategory,
      subcategory: subCategory,
      flowerType: productInput.flowerType?.trim() || 'Seasonal Blooms',
      price: priceNum,
      originalPrice: origNum,
      occasions: productInput.occasions?.length ? productInput.occasions : ['birthday', 'special-gifts'],
      ownerBranch,
      branches: [ownerBranch],
      images: [imgUrl],
      shortDescription: productInput.description?.trim() || 'Handcrafted seasonal arrangement from Swaraj Florist studio.',
      description: productInput.description?.trim() || 'Handcrafted seasonal arrangement from Swaraj Florist studio.',
      inStock: productInput.inStock !== false,
      stemBreakdown: [productInput.flowerType || 'Fresh Blooms', 'Foliage Greens', 'Studio Ribbon'],
      careTips: [
        'Trim stems at a 45-degree angle before placing in fresh water.',
        'Refresh water every 48 hours.'
      ],
      freshnessGuarantee: '7-day studio freshness guarantee.',
      badge: productInput.badge?.trim() || '',
      rating: 5.0,
      reviewCount: 1,
      isCustomAdded: true
    };
    const next = [newProd, ...allProducts];
    setAllProducts(next);
    writeLocal('swaraj_products_v5', next);

    const parentCat = allCategories.find((c) => c.slug === mainCategory);
    if (parentCat) saveMainCategoryToFirestore(parentCat);
    const parentSub = allSubcategories.find((s) => s.slug === subCategory && s.mainCategory === mainCategory);
    if (parentSub) saveSubcategoryToFirestore(parentSub, mainCategory);
    saveProductToHierarchy(newProd);

    showToast(`Added "${newProd.name}" to catalog!`);
    return newProd;
  };

  const updateProduct = (productId, patch) => {
    const existing = allProducts.find((p) => p.id === productId);
    if (!adminUser?.branch || existing?.ownerBranch !== adminUser.branch) {
      showToast('You can only edit flowers assigned to your branch.', 'error');
      return false;
    }
    const oldMain = existing?.category || 'event-flowers';
    const oldSub = existing?.collection || existing?.subcategory || oldMain;
    let updatedProd = null;
    const next = allProducts.map((prod) => {
      if (prod.id === productId) {
        const nextCollection = patch.collection || patch.subcategory || prod.collection || prod.subcategory;
        updatedProd = {
          ...prod,
          ...patch,
          ownerBranch: adminUser.branch,
          branches: [adminUser.branch],
          catalogRevision: true,
          collection: nextCollection,
          subcategory: nextCollection
        };
        return updatedProd;
      }
      return prod;
    });
    setAllProducts(next);
    writeLocal('swaraj_products_v5', next);
    if (updatedProd) {
      saveProductToHierarchy(updatedProd, oldMain, oldSub);
    }
  };

  const deleteProduct = async (productId) => {
    const target = allProducts.find((p) => p.id === productId);
    if (!adminUser?.branch || target?.ownerBranch !== adminUser.branch) {
      showToast('You can only delete flowers assigned to your branch.', 'error');
      return false;
    }

    const deletedIds = new Set(getDeletedIds());
    deletedIds.add(productId);
    persistDeletedProductIdsLocally([...deletedIds]);

    const rollbackDeletion = async () => {
      const remainingIds = [...getDeletedIds()].filter((id) => id !== productId);
      persistDeletedProductIdsLocally(remainingIds);
      const tombstoneRollbackSucceeded = await saveSiteConfigFields({ deletedProductIds: remainingIds });
      const restoredProducts = allProducts.some((product) => product.id === productId)
        ? allProducts
        : [target, ...allProducts];
      setAllProducts(restoredProducts);
      writeLocal('swaraj_products_v5', restoredProducts);
      writeLocal('swaraj_products_v7', restoredProducts);
      return tombstoneRollbackSucceeded;
    };

    try {
      const tombstoneSaved = await saveSiteConfigFields({ deletedProductIds: [...deletedIds] });
      if (!tombstoneSaved) {
        throw new Error('Could not sync the deletion status to Firestore.');
      }

      const deleted = await deleteProductFromHierarchy(target);
      if (!deleted) {
        throw new Error('Could not delete the flower record from Firestore.');
      }

      const next = allProducts.filter((prod) => prod.id !== productId);
      setAllProducts(next);
      writeLocal('swaraj_products_v5', next);
      writeLocal('swaraj_products_v7', next);

      const imgUrls = [...new Set([target.image, ...(Array.isArray(target.images) ? target.images : [])])]
        .filter((url) => typeof url === 'string' && url.includes('firebasestorage.googleapis.com'));
      const failedImageDeletes = [];
      for (const url of imgUrls) {
        try {
          if (await isProductImageReferenced(url)) continue;
          await deleteObject(storageRef(storage, url));
        } catch (error) {
          failedImageDeletes.push(error);
          console.warn('Flower was deleted, but its Firebase Storage image could not be removed:', error);
        }
      }

      if (failedImageDeletes.length > 0) {
        showToast('Flower deleted. One or more images could not be removed from Firebase Storage.', 'info');
      } else {
        showToast('Flower permanently deleted from the catalog.', 'success');
      }
      return true;
    } catch (error) {
      console.error('Flower deletion failed:', error);
      const tombstoneRollbackSucceeded = await rollbackDeletion();
      const detail = error?.message || 'Unknown Firestore error.';
      showToast(
        tombstoneRollbackSucceeded
          ? `Could not delete flower: ${detail}`
          : `Could not delete flower: ${detail} Deleted status rollback also failed.`,
        'error'
      );
      return false;
    }
  };

  const resetProductsCatalog = () => {
    if (!adminUser?.branch) {
      showToast('A verified branch admin account is required.', 'error');
      return;
    }
    showToast('A branch-specific catalog reset is not available. Delete or edit your branch flowers instead.', 'error');
  };

  // --- Newsletter Subscribers ---
  const addSubscriber = (email) => {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean) return;
    if (subscribers.some((s) => s.email === clean)) return;
    const entry = { email: clean, date: new Date().toISOString() };
    const next = [entry, ...subscribers];
    setSubscribers(next);
    writeLocal('swaraj_subscribers', next);
    saveSubscriberToFirestore(entry);
  };

  // --- Promo Coupons Management ---
  const addPromoCoupon = ({ code, type, value, label }) => {
    const cleanCode = String(code || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) return false;
    if (couponsCatalog.some((c) => c.code === cleanCode)) {
      showToast(`Coupon ${cleanCode} already exists.`, 'info');
      return false;
    }
    const next = [
      {
        code: cleanCode,
        type: type || 'percent',
        value: Number(value) || 10,
        label: label?.trim() || `${cleanCode} Offer`,
        active: true,
        builtIn: false
      },
      ...couponsCatalog
    ];
    setCouponsCatalog(next);
    writeLocal('swaraj_coupons', next);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, coupons: next });
    showToast(`Promo code ${cleanCode} created!`);
    return true;
  };

  const togglePromoCoupon = (code) => {
    const next = couponsCatalog.map((c) => (c.code === code ? { ...c, active: !c.active } : c));
    setCouponsCatalog(next);
    writeLocal('swaraj_coupons', next);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, coupons: next });
  };

  const deletePromoCoupon = (code) => {
    const next = couponsCatalog.filter((c) => c.code !== code);
    setCouponsCatalog(next);
    writeLocal('swaraj_coupons', next);
    saveSiteConfigFields({ schemaVersion: STORE_SCHEMA_VERSION, coupons: next });
    showToast(`Promo code ${code} deleted.`, 'info');
  };

  // Quick View Helpers
  const openQuickView = (product) => setQuickViewProduct(product);
  const closeQuickView = () => setQuickViewProduct(null);

  // Cart Drawer
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Currency formatter
  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  return (
    <AppContext.Provider
      value={{
        products,
        allProducts,
        categories,
        allCategories,
        subcategories,
        allSubcategories,
        addSubcategory,
        updateSubcategory,
        deleteSubcategory,
        resetSubcategories,
        occasions,
        allOccasions,
        addOccasion,
        updateOccasion,
        deleteOccasion,
        resetOccasions,
        selectedBranch,
        activeBranch,
        branches: BRANCH_LIST,
        switchBranch,
        cart,
        cartCount,
        cartSubtotal,
        cartTotal,
        shippingFee,
        discountAmount,
        coupon,
        couponError,
        applyCoupon,
        removeCoupon,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        freeShippingProgress,
        FREE_SHIPPING_THRESHOLD,
        isEligibleForFreeShipping,
        wishlist,
        toggleWishlist,
        isInWishlist,
        orders,
        createOrder,
        recordVerifiedOrder,
        updateOrderStatus,
        deleteOrder,
        inquiries,
        addInquiry,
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
        addProduct,
        updateProduct,
        deleteProduct,
        resetProductsCatalog,
        subscribers,
        addSubscriber,
        couponsCatalog,
        addPromoCoupon,
        togglePromoCoupon,
        deletePromoCoupon,
        adminUser,
        isAdminAuthenticated: Boolean(adminUser),
        adminLogin,
        adminLoginWithGoogle,
        loginWithGoogle,
        adminLogout,
        isCartOpen,
        openCart,
        closeCart,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
        formatPrice,
        user,
        login,
        register,
        logout,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
