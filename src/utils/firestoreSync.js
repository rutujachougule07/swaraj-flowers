import {
  doc,
  collection,
  collectionGroup,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  writeBatch,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../firebase';

export const LEGACY_PUBLIC_STORE_DOC = doc(db, 'store', 'public');
export const SITE_CONFIG_DOC = doc(db, 'siteConfig', 'public');
export const ORDERS_COLLECTION = collection(db, 'orders');
export const INQUIRIES_COLLECTION = collection(db, 'inquiries');
export const SUBSCRIBERS_COLLECTION = collection(db, 'subscribers');

/**
 * Strips undefined values cleanly so Firestore setDoc/updateDoc never rejects on undefined fields.
 */
function sanitizeForFirestore(value) {
  return JSON.parse(JSON.stringify(value));
}

async function commitOperationsInChunks(operations) {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    const slice = operations.slice(i, i + CHUNK_SIZE);
    slice.forEach((op) => {
      if (op.type === 'set') {
        batch.set(op.ref, op.data, op.options || {});
      } else if (op.type === 'delete') {
        batch.delete(op.ref);
      }
    });
    await batch.commit();
  }
}

export async function getLegacyPublicStoreOnce() {
  try {
    const snap = await getDoc(LEGACY_PUBLIC_STORE_DOC);
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.warn('Firestore legacy store/public read skipped:', err?.message || err);
    return null;
  }
}

export async function deleteLegacyPublicStoreDoc() {
  try {
    await deleteDoc(LEGACY_PUBLIC_STORE_DOC);
    return true;
  } catch (err) {
    console.warn('Firestore legacy store/public cleanup skipped:', err?.message || err);
    return false;
  }
}

export async function saveSiteConfigFields(fields) {
  try {
    await setDoc(
      SITE_CONFIG_DOC,
      {
        ...sanitizeForFirestore(fields),
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('Firestore siteConfig/public write skipped:', err?.message || err);
    return false;
  }
}

export function subscribeSiteConfig(onData) {
  return onSnapshot(
    SITE_CONFIG_DOC,
    (snapshot) => {
      onData(snapshot.exists() ? snapshot.data() : null);
    },
    (err) => {
      console.warn('Firestore siteConfig/public listener error:', err?.message || err);
    }
  );
}

/**
 * Syncs the 2-level hierarchy into Firestore:
 * store/{mainCategory}/products/{productId}
 */
export async function syncFullStoreHierarchy({ categories = [], products = [] }) {
  try {
    const now = new Date().toISOString();
    const ops = [];

    const catMap = new Map();
    categories.forEach((cat) => {
      const slug = cat.slug || cat.id;
      if (!slug || slug === 'public') return;
      catMap.set(slug, cat);
      ops.push({
        type: 'set',
        ref: doc(db, 'store', slug),
        data: sanitizeForFirestore({ ...cat, id: slug, slug, updatedAt: now }),
        options: { merge: true }
      });
    });

    products.forEach((prod) => {
      if (!prod?.id) return;
      const mainSlug = prod.category || 'event';

      if (!catMap.has(mainSlug)) {
        catMap.set(mainSlug, { id: mainSlug, slug: mainSlug, name: mainSlug });
        ops.push({
          type: 'set',
          ref: doc(db, 'store', mainSlug),
          data: sanitizeForFirestore({ id: mainSlug, slug: mainSlug, name: mainSlug, updatedAt: now }),
          options: { merge: true }
        });
      }

      ops.push({
        type: 'set',
        ref: doc(db, 'store', mainSlug, 'products', prod.id),
        data: sanitizeForFirestore({
          ...prod,
          category: mainSlug,
          updatedAt: now
        }),
        options: { merge: true }
      });
    });

    await commitOperationsInChunks(ops);
    return true;
  } catch (err) {
    console.warn('Firestore hierarchy sync skipped:', err?.message || err);
    return false;
  }
}

export async function saveMainCategoryToFirestore(cat) {
  try {
    const slug = cat.slug || cat.id;
    if (!slug || slug === 'public') return false;
    await setDoc(
      doc(db, 'store', slug),
      sanitizeForFirestore({ ...cat, id: slug, slug, updatedAt: new Date().toISOString() }),
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('Firestore main category save skipped:', err?.message || err);
    return false;
  }
}

// Existing shops may still store a flower under its previous collection.
const productPaths = new Map();
const subcategoryPaths = new Map();
const normalizeCategorySlug = (slug) => (slug === 'wedding-flowers' ? 'wedding' : slug);
const productPathKey = (product) => `${normalizeCategorySlug(product.category || 'event')}/${product.id}`;

function productDeleteOps(product) {
  const paths = productPaths.get(productPathKey(product)) || [doc(db, 'store', product.category,
    'subcategories', product.collection || product.subcategory || product.category, 'products', product.id)];
  return paths.map(ref => ({ type: 'delete', ref }));
}

export async function deleteMainCategoryFromFirestore(mainCatSlug, subcats = [], prods = []) {
  try {
    const ops = [];
    prods.forEach(product => ops.push(...productDeleteOps(product)));
    subcats.forEach((s) => {
      ops.push({
        type: 'delete',
        ref: subcategoryPaths.get(s.legacySlug || s.slug) || doc(db, 'store', mainCatSlug, 'subcategories', s.slug || s.id)
      });
    });
    ops.push({ type: 'delete', ref: doc(db, 'store', mainCatSlug) });
    await commitOperationsInChunks(ops);
    return true;
  } catch (err) {
    console.warn('Firestore main category delete skipped:', err?.message || err);
    return false;
  }
}

export async function saveSubcategoryToFirestore(subcat, mainCategoryFallback) {
  try {
    const subSlug = subcat.slug || subcat.id;
    const mainSlug = subcat.mainCategory || mainCategoryFallback || 'event-flowers';
    if (!subSlug) return false;
    await setDoc(
      doc(db, 'store', mainSlug, 'subcategories', subSlug),
      sanitizeForFirestore({
        ...subcat,
        id: subSlug,
        slug: subSlug,
        mainCategory: mainSlug,
        updatedAt: new Date().toISOString()
      }),
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('Firestore subcategory save skipped:', err?.message || err);
    return false;
  }
}

export async function deleteSubcategoryFromFirestore(mainSlug, subSlug, prods = [], legacySlug) {
  try {
    const ops = prods.flatMap(productDeleteOps);
    ops.push({ type: 'delete', ref: doc(db, 'store', mainSlug, 'subcategories', subSlug) });
    const previous = legacySlug && subcategoryPaths.get(legacySlug);
    if (previous && previous.path !== ops[ops.length - 1].ref.path) ops.push({ type: 'delete', ref: previous });
    await commitOperationsInChunks(ops);
    return true;
  } catch (err) {
    console.warn('Firestore subcategory delete skipped:', err?.message || err);
    return false;
  }
}

export async function saveProductToHierarchy(product, oldMainCat) {
  try {
    const mainSlug = product.category || 'event';
    const ref = doc(db, 'store', mainSlug, 'products', product.id);
    const previous = productPaths.get(productPathKey(product)) || (oldMainCat ? [doc(db, 'store', oldMainCat, 'products', product.id)] : []);
    const batch = writeBatch(db);
    previous.filter(old => old.path !== ref.path).forEach(old => batch.delete(old));
    batch.set(ref, sanitizeForFirestore({
      ...product,
      category: mainSlug,
      updatedAt: new Date().toISOString()
    }), { merge: true });
    await batch.commit();
    return true;
  } catch (err) {
    console.warn('Firestore product hierarchy write skipped:', err?.message || err);
    return false;
  }
}

export async function deleteProductFromHierarchy(product) {
  try {
    const ops = [
      { type: 'delete', ref: doc(db, 'store', product.category || 'event', 'products', product.id) },
      ...productDeleteOps(product)
    ];
    const snap = await getDocs(collectionGroup(db, 'products'));
    snap.forEach((d) => {
      const category = normalizeCategorySlug(d.ref.path.split('/')[1]);
      if ((d.id === product.id || d.data()?.id === product.id) &&
        category === normalizeCategorySlug(product.category || 'event')) {
        ops.push({ type: 'delete', ref: d.ref });
      }
    });
    await commitOperationsInChunks(ops);
    return true;
  } catch (err) {
    console.warn('Firestore product hierarchy delete skipped:', err?.message || err);
    return false;
  }
}

export function subscribeStoreHierarchy({ onCategories, onSubcategories, onProducts }) {
  const unsubCats = onSnapshot(
    collection(db, 'store'),
    (snapshot) => {
      const list = snapshot.docs
        .filter((d) => d.id !== 'public')
        .map((d) => ({ ...d.data(), id: d.id, slug: d.data().slug || d.id }));
      onCategories(list);
    },
    (err) => {
      console.warn('Firestore store categories listener error:', err?.message || err);
    }
  );

  const unsubSubcats = onSnapshot(
    collectionGroup(db, 'subcategories'),
    (snapshot) => {
      subcategoryPaths.clear();
      snapshot.docs.forEach(entry => subcategoryPaths.set(entry.id, entry.ref));
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        const parentMain = d.ref.parent?.parent?.id || data.mainCategory || 'event-flowers';
        return {
          ...data,
          id: d.id,
          slug: data.slug || d.id,
          mainCategory: data.mainCategory || parentMain
        };
      });
      onSubcategories(list);
    },
    (err) => {
      console.warn('Firestore subcategories listener error:', err?.message || err);
    }
  );

  const unsubProds = onSnapshot(
    collectionGroup(db, 'products'),
    (snapshot) => {
      productPaths.clear();
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        const id = data.id || d.id;
        const pathCategory = normalizeCategorySlug(d.ref.path.split('/')[1] || data.category || 'event-flowers');
        const key = `${pathCategory}/${id}`;
        if (!productPaths.has(key)) productPaths.set(key, []);
        productPaths.get(key).push(d.ref);
        const subDoc = d.ref.parent?.parent;
        const mainDoc = subDoc?.parent?.parent;
        const subSlug = subDoc?.id || data.collection || data.subcategory;
        const mainSlug = mainDoc?.id || data.category || 'event-flowers';
        return {
          ...data,
          id: data.id || d.id,
          category: data.category || mainSlug,
          collection: data.collection || subSlug,
          subcategory: data.subcategory || subSlug
        };
      });
      onProducts(list);
    },
    (err) => {
      console.warn('Firestore products listener error:', err?.message || err);
    }
  );

  return () => {
    unsubCats();
    unsubSubcats();
    unsubProds();
  };
}

export function subscribeOrders(branch, onOrders) {
  return onSnapshot(
    query(ORDERS_COLLECTION, where('branch', '==', branch)),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ ...d.data(), id: d.data().id || d.id }))
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      onOrders(list);
    },
    (err) => {
      console.warn('Firestore orders listener error:', err?.message || err);
    }
  );
}

export async function saveOrderToFirestore(order) {
  try {
    await setDoc(doc(db, 'orders', order.id), sanitizeForFirestore(order));
    return true;
  } catch (err) {
    console.warn('Firestore order save skipped:', err?.message || err);
    return false;
  }
}

export async function updateOrderStatusInFirestore(orderId, status) {
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
    return true;
  } catch (err) {
    console.warn('Firestore order status update skipped:', err?.message || err);
    return false;
  }
}

export async function deleteOrderFromFirestore(orderId) {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
    return true;
  } catch (err) {
    console.warn('Firestore order delete skipped:', err?.message || err);
    return false;
  }
}

export function subscribeInquiries(branch, onInquiries) {
  return onSnapshot(
    query(INQUIRIES_COLLECTION, where('branch', '==', branch)),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ ...d.data(), id: d.data().id || d.id }))
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      onInquiries(list);
    },
    (err) => {
      console.warn('Firestore inquiries listener error:', err?.message || err);
    }
  );
}

export async function saveInquiryToFirestore(inquiry) {
  try {
    await setDoc(doc(db, 'inquiries', inquiry.id), sanitizeForFirestore(inquiry));
    return true;
  } catch (err) {
    console.warn('Firestore inquiry save skipped:', err?.message || err);
    return false;
  }
}

export async function updateInquiryStatusInFirestore(id, status) {
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
    return true;
  } catch (err) {
    console.warn('Firestore inquiry status update skipped:', err?.message || err);
    return false;
  }
}

export async function deleteInquiryFromFirestore(id) {
  try {
    await deleteDoc(doc(db, 'inquiries', id));
    return true;
  } catch (err) {
    console.warn('Firestore inquiry delete skipped:', err?.message || err);
    return false;
  }
}

export function subscribeSubscribers(onSubscribers) {
  return onSnapshot(
    SUBSCRIBERS_COLLECTION,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => d.data())
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      onSubscribers(list);
    },
    (err) => {
      console.warn('Firestore subscribers listener error:', err?.message || err);
    }
  );
}

export async function isProductImageReferenced(imageUrl) {
  const [products, subcategories, categories, siteConfig] = await Promise.all([
    getDocs(collectionGroup(db, 'products')),
    getDocs(collectionGroup(db, 'subcategories')),
    getDocs(collection(db, 'store')),
    getDoc(SITE_CONFIG_DOC)
  ]);
  const containsUrl = (value) => {
    if (value === imageUrl) return true;
    if (Array.isArray(value)) return value.some(containsUrl);
    if (value && typeof value === 'object') return Object.values(value).some(containsUrl);
    return false;
  };
  return [...products.docs, ...subcategories.docs, ...categories.docs].some((entry) => containsUrl(entry.data()))
    || (siteConfig.exists() && containsUrl(siteConfig.data()));
}

export async function saveSubscriberToFirestore(subscriber) {
  try {
    const docId = encodeURIComponent(subscriber.email);
    await setDoc(doc(db, 'subscribers', docId), sanitizeForFirestore(subscriber));
    return true;
  } catch (err) {
    console.warn('Firestore subscriber save skipped:', err?.message || err);
    return false;
  }
}

export async function getCustomerFromFirestore(email) {
  try {
    const docId = encodeURIComponent(String(email || '').trim().toLowerCase());
    if (!docId) return null;
    const snap = await getDoc(doc(db, 'customers', docId));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.warn('Firestore customer read skipped:', err?.message || err);
    return null;
  }
}

export async function saveCustomerToFirestore(customer) {
  try {
    const docId = encodeURIComponent(String(customer.email || '').trim().toLowerCase());
    if (!docId) return false;
    await setDoc(doc(db, 'customers', docId), sanitizeForFirestore(customer));
    return true;
  } catch (err) {
    console.warn('Firestore customer save skipped:', err?.message || err);
    return false;
  }
}
