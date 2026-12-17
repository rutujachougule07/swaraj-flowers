export const DEFAULT_BRANCH_ID = 'goa';

export const BRANCHES = {
  goa: {
    id: 'goa',
    name: 'Goa',
    label: 'Goa Store',
    welcome: 'Welcome to Swaraj Florist — Goa Store',
    welcomeTitle: 'Welcome to Swaraj Florist — Goa Store',
    badge: 'Goa Coastal Studio',
    tagline: 'Event Florals, Fresh Bouquets, Tropical Orchids & Woven Baskets',
    note: 'Event & gifting florals only in Goa. (Wedding florals are exclusively available at our Sangli Store.)',
    specialtyNote:
      'Event bouquets, table flowers, flower baskets and anniversary chocolate gifts in Goa.',
    heroEyebrow: 'SWARAJ FLORIST · GOA STORE',
    heroTitle: 'Coastal',
    heroEm: 'blooms.',
    heroCopy:
      'Velvet roses, Phalaenopsis orchids and woven willow baskets crafted fresh at our Goa studio.',
    heroSubtitle:
      'Velvet roses, Phalaenopsis orchids and woven willow baskets crafted fresh at our Goa studio.',
    hasWeddings: false,
    city: 'Margao, Goa',
    state: 'Goa',
    contactName: 'Sagar Mirajkar',
    address: 'Shop No. 4, Jackfern Appt, Opp. Multipurpose College, Borda, Margao, Goa 403601',
    phone: '+91 95116 18834',
    email: 'swarajfloristgoa@gmail.com',
    pincodePrefixes: ['403'],
    samplePincode: '403601',
    deliveryFee: 199,
    freeShippingThreshold: 2999,
    sameDayCutoff: '2:00 PM',
    hours: '8:00 AM – 9:30 PM'
  },
  sangli: {
    id: 'sangli',
    name: 'Sangli',
    label: 'Sangli Store',
    welcome: 'Welcome to Swaraj Florist — Sangli Store',
    welcomeTitle: 'Welcome to Swaraj Florist — Sangli Store',
    badge: 'Sangli Heritage & Wedding Studio',
    tagline: 'Bridal Bouquets, Wedding Floristry & Heritage Collections',
    note: 'Full Sangli collection including Bridal Lilies, Wedding Bouquets, Roses & Artisanal Baskets.',
    specialtyNote:
      'Event flowers and anniversary gifts, plus bridal bouquets, wedding party flowers and reception arrangements in Sangli.',
    heroEyebrow: 'SWARAJ FLORIST · SANGLI WEDDING & ATELIER',
    heroTitle: 'Heritage',
    heroEm: 'weddings.',
    heroCopy:
      'Bridal Casablanca lilies, ceremonial wedding bouquets and heirloom roses crafted at our Sangli atelier.',
    heroSubtitle:
      'Bridal Casablanca lilies, ceremonial wedding bouquets and heirloom roses crafted at our Sangli atelier.',
    hasWeddings: true,
    city: 'Sangli',
    state: 'Maharashtra',
    contactName: 'Ravi',
    address: 'Near Ram Mandir, Ram Mandir Chowk, Tal. Miraj, Dist. Sangli 416416, Maharashtra',
    phone: '+91 70831 15598',
    email: 'swarajflorist@yahoo.com',
    pincodePrefixes: ['416'],
    samplePincode: '416416',
    deliveryFee: 149,
    freeShippingThreshold: 2499,
    sameDayCutoff: '3:00 PM',
    hours: '7:00 AM – 8:30 PM'
  }
};

export const BRANCH_LIST = Object.values(BRANCHES);

/**
 * Normalizes any branch label/slug/name to 'goa' or 'sangli'.
 */
export function normalizeBranchId(value) {
  if (!value) return DEFAULT_BRANCH_ID;
  const cleaned = String(value).trim().toLowerCase();
  if (cleaned === 'sangli' || cleaned.includes('sangli')) return 'sangli';
  return 'goa';
}

/**
 * Infers fulfillment branch from a 6-digit Indian PIN code (403xxx -> Goa, 416xxx -> Sangli).
 */
export function detectBranchByPincode(pincode) {
  const digits = String(pincode || '').trim();
  if (digits.length < 3) return null;
  const match = BRANCH_LIST.find((branch) =>
    branch.pincodePrefixes.some((prefix) => digits.startsWith(prefix))
  );
  return match ? match.id : null;
}

/**
 * Checks whether a product is stocked at the given branch.
 */
export function isProductAvailableInBranch(product, branchId) {
  if (['wedding', 'wedding-flowers'].includes(product?.category) && !BRANCHES[normalizeBranchId(branchId)].hasWeddings) return false;
  if (!product || !Array.isArray(product.branches) || product.branches.length === 0) {
    return true;
  }
  return product.branches.includes(normalizeBranchId(branchId));
}
