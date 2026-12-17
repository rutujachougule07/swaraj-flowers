import products from './products.json';
import categories from './categories.json';
import subcategories from './subcategories.json';

export { products, categories };

// Upgrade built-in stock when an older local cache or Firestore snapshot is loaded.
const retiredProducts = new Set([
  "studio-pink-stargazer-lilies",
  "studio-meadow-buckets-mix",
  "studio-lavender-meadow",
  "studio-sunflower-harvest",
  "studio-market-ranunculus-basket",
  "studio-heritage-rose-basket",
  "studio-silk-ivory-roses",
  "studio-craft-pink-tulips",
  "studio-craft-lavender-lily",
  "studio-silk-white-orchid-pot"
]);
const currentProducts = new Map(products.map(product => [product.id, product]));

export function upgradeProducts(records) {
  const unique = new Map();
  for (const record of records) {
    const normalized = record.category === 'wedding-flowers'
      ? { ...record, category: 'wedding' }
      : record;
    const seed = currentProducts.get(normalized.id);
    if (!normalized.isCustomAdded && !seed) continue;
    if (!normalized.isCustomAdded && !normalized.catalogRevision && retiredProducts.has(normalized.id)) continue;
    const revised = seed && !normalized.isCustomAdded && !normalized.catalogRevision
      ? { ...normalized, ...seed, inStock: normalized.inStock ?? seed.inStock }
      : normalized;
    // A saved edit at the new path takes precedence over an older studio record.
    if (!unique.has(normalized.id) || normalized.catalogRevision) unique.set(normalized.id, revised);
  }
  for (const seed of products) {
    if (!unique.has(seed.id)) {
      unique.set(seed.id, seed);
    }
  }
  return Array.from(unique.values());
}

export function upgradeSubcategories(records) {
  const current = new Map(records.filter(item => item.catalogRevision || item.isCustomAdded).map(item => [item.slug, item]));
  for (const item of records) {
    if (item.catalogRevision || item.isCustomAdded) continue;
    const seed = subcategories.find(sub => sub.legacySlug === item.slug || sub.slug === item.slug);
    if (seed && !current.has(seed.slug)) current.set(seed.slug, seed);
    else if (!seed && item.slug !== 'artificial-flowers' && !current.has(item.slug)) current.set(item.slug, item);
  }
  return Array.from(current.values());
}
