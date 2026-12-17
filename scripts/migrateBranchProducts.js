import { createHash, randomUUID } from 'node:crypto';
import { getAdminFirestore } from '../server/firebaseAdmin.js';
import { getAdminStorageBucket } from '../server/firebaseAdmin.js';
import { FieldValue } from 'firebase-admin/firestore';

const applyChanges = process.argv.includes('--apply');
const migrateStorage = process.argv.includes('--migrate-storage');
const branches = new Set(['goa', 'sangli']);
const validBranch = (value) => branches.has(value);
const normalizeCategory = (value) => (value === 'wedding-flowers' ? 'wedding' : value);

function chooseSource(entries) {
  return [...entries].sort((a, b) => {
    const aRevision = Number(a.data.catalogRevision) || 0;
    const bRevision = Number(b.data.catalogRevision) || 0;
    if (aRevision !== bRevision) return bRevision - aRevision;
    return String(b.data.updatedAt || '').localeCompare(String(a.data.updatedAt || ''));
  })[0];
}

function replaceProductIds(value, idMap) {
  if (typeof value === 'string') return idMap.get(value) || value;
  if (Array.isArray(value)) return value.map((item) => replaceProductIds(item, idMap));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, replaceProductIds(item, idMap)])
    );
  }
  return value;
}

function getStorageObjectPath(url) {
  if (typeof url !== 'string') return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'firebasestorage.googleapis.com') return null;
    const encodedPath = parsed.pathname.split('/o/')[1];
    return encodedPath ? decodeURIComponent(encodedPath) : null;
  } catch {
    return null;
  }
}

function getBranchStorageTarget(url, branch) {
  const sourcePath = getStorageObjectPath(url);
  if (!sourcePath || !sourcePath.startsWith('uploads/')) return null;
  const parts = sourcePath.split('/');
  if (parts[1] === branch) return null;
  const suffix = createHash('sha256').update(sourcePath).digest('hex').slice(0, 12);
  return { sourcePath, targetPath: `uploads/${branch}/${suffix}-${parts[parts.length - 1]}` };
}

function makeDownloadUrl(bucketName, objectPath, token) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`;
}

async function commitInChunks(db, operations) {
  const chunkSize = 400;
  for (let index = 0; index < operations.length; index += chunkSize) {
    const batch = db.batch();
    operations.slice(index, index + chunkSize).forEach((operation) => {
      if (operation.type === 'set') batch.set(operation.ref, operation.data, operation.options || {});
      else batch.delete(operation.ref);
    });
    await batch.commit();
  }
}

try {
  const db = getAdminFirestore();
  const snapshot = await db.collectionGroup('products').get();
  const legacyStoreRef = db.collection('store').doc('public');
  const legacyStoreSnapshot = await legacyStoreRef.get();
  const legacyProducts = Array.isArray(legacyStoreSnapshot.data()?.products)
    ? legacyStoreSnapshot.data().products
    : [];
  const unidentifiedLegacyProductCount = legacyProducts.filter((product) => !product?.id).length;
  if (applyChanges && unidentifiedLegacyProductCount > 0) {
    throw new Error(
      `${unidentifiedLegacyProductCount} legacy product(s) have no ID. Add IDs before applying the migration.`
    );
  }
  const docsByPath = new Map(snapshot.docs.map((entry) => [entry.ref.path, entry]));
  const groups = new Map();

  const addProductToGroup = (data, ref) => {
    if (!data || typeof data !== 'object') return;
    const id = String(data.id || ref?.id || '');
    if (!id) return;
    const category = normalizeCategory(data.category || ref?.path.split('/')[1] || 'event-flowers');
    const key = `${category}/${id}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ data, ref });
  };

  snapshot.docs.forEach((entry) => addProductToGroup(entry.data(), entry.ref));
  legacyProducts.forEach((product) => addProductToGroup(product, null));

  /*
   * Legacy products live inside store/public. They are copied into the owned
   * hierarchy before the products field is cleared from that legacy document.
   */
  const migratedLegacyProductCount = legacyProducts.filter((product) => product?.id).length;

  const operations = [];
  const sangliProductIds = new Map();
  const storageMoves = new Map();
  let duplicatedProducts = 0;
  let normalizedProducts = 0;
  const bucket = applyChanges && migrateStorage ? getAdminStorageBucket() : null;

  for (const entries of groups.values()) {
    const source = chooseSource(entries);
    const explicitOwners = [...new Set(entries.map((entry) => entry.data.ownerBranch).filter(validBranch))];
    const existingBranches = entries.flatMap((entry) =>
      Array.isArray(entry.data.branches) ? entry.data.branches.filter(validBranch) : []
    );
    const owners = explicitOwners.length
      ? explicitOwners
      : [...new Set(existingBranches.length ? existingBranches : ['goa', 'sangli'])];
    const sourceCategory =
      source.data.category ||
      source.ref?.path.split('/')[1] ||
      'event-flowers';
    const category = normalizeCategory(sourceCategory);
    const baseId = String(source.data.id || source.ref?.id || 'product');
    const targetPaths = new Set();
    const updatedAt = new Date().toISOString();

    if (owners.length > 1) duplicatedProducts += 1;
    if (category !== sourceCategory || explicitOwners.length === 0 || owners.length > 1) normalizedProducts += 1;

    for (const branch of owners) {
      const targetId = owners.length > 1 && branch === 'sangli' ? `${baseId}--sangli` : baseId;
      const targetPath = `store/${category}/products/${targetId}`;
      const existingTarget = docsByPath.get(targetPath);
      if (existingTarget && !entries.some((entry) => entry.ref?.path === targetPath)) {
        const existingId = String(existingTarget.data().id || existingTarget.id);
        if (existingId !== targetId) {
          throw new Error(`Product ID collision at ${targetPath}; no changes have been written.`);
        }
      }

      targetPaths.add(targetPath);
      if (branch === 'sangli' && targetId !== baseId) sangliProductIds.set(baseId, targetId);
      const migrateImage = async (url) => {
        const move = getBranchStorageTarget(url, branch);
        if (!move) return url;
        const moveKey = `${move.sourcePath}=>${move.targetPath}`;
        storageMoves.set(moveKey, move);
        if (!bucket) return url;

        const sourceFile = bucket.file(move.sourcePath);
        const targetFile = bucket.file(move.targetPath);
        const [targetExists] = await targetFile.exists();
        if (!targetExists) await sourceFile.copy(targetFile);
        const [metadata] = await targetFile.getMetadata();
        const existingTokens = metadata.metadata?.firebaseStorageDownloadTokens;
        const token = existingTokens?.split(',')[0] || randomUUID();
        await targetFile.setMetadata({
          metadata: {
            ...(metadata.metadata || {}),
            firebaseStorageDownloadTokens: token
          }
        });
        return makeDownloadUrl(bucket.name, move.targetPath, token);
      };
      const migratedImage = await migrateImage(source.data.image);
      const migratedImages = Array.isArray(source.data.images)
        ? await Promise.all(source.data.images.map(migrateImage))
        : source.data.images;
      operations.push({
        type: 'set',
        ref: db.doc(targetPath),
        data: {
          ...source.data,
          ...(source.data.image ? { image: migratedImage } : {}),
          ...(Array.isArray(source.data.images) ? { images: migratedImages } : {}),
          id: targetId,
          category,
          ownerBranch: branch,
          branches: [branch],
          isCustomAdded: true,
          catalogRevision: true,
          updatedAt
        }
      });
    }

    entries.forEach((entry) => {
      if (entry.ref && !targetPaths.has(entry.ref.path)) {
        operations.push({ type: 'delete', ref: entry.ref });
      }
    });
  }

  const orderSnapshot = await db.collection('orders').get();
  const inquirySnapshot = await db.collection('inquiries').get();
  const siteConfigRef = db.collection('siteConfig').doc('public');
  const siteConfigSnapshot = await siteConfigRef.get();
  const orderBackfills = orderSnapshot.docs.filter((entry) => !validBranch(entry.data().branch));
  const inquiryBackfills = inquirySnapshot.docs.filter((entry) => !validBranch(entry.data().branch));

  if (sangliProductIds.size && siteConfigSnapshot.exists) {
    const data = siteConfigSnapshot.data();
    const landingConfig = data.landingConfig;
    if (landingConfig?.branches?.sangli) {
      operations.push({
        type: 'set',
        ref: siteConfigRef,
        data: {
          landingConfig: {
            ...landingConfig,
            branches: {
              ...landingConfig.branches,
              sangli: replaceProductIds(landingConfig.branches.sangli, sangliProductIds)
            }
          },
          updatedAt: new Date().toISOString()
        },
        options: { merge: true }
      });
    }
  }

  orderBackfills.forEach((entry) => {
    operations.push({ type: 'set', ref: entry.ref, data: { ...entry.data(), branch: 'goa' } });
  });
  inquiryBackfills.forEach((entry) => {
    operations.push({ type: 'set', ref: entry.ref, data: { ...entry.data(), branch: 'goa' } });
  });

  console.log(`Firebase project: ${db.app.options.projectId || 'configured service account'}`);
  console.log(`Products examined: ${groups.size}`);
  console.log(`Legacy products included: ${migratedLegacyProductCount}`);
  console.log(`Legacy products missing IDs: ${unidentifiedLegacyProductCount}`);
  console.log(`Shared products to split: ${duplicatedProducts}`);
  console.log(`Products to normalize: ${normalizedProducts}`);
  console.log(`Storage objects to copy into branch folders: ${storageMoves.size}`);
  console.log(`Orders to assign to Goa: ${orderBackfills.length}`);
  console.log(`Inquiries to assign to Goa: ${inquiryBackfills.length}`);
  console.log(applyChanges ? 'Applying migration.' : 'Dry run only. Re-run with --apply to write changes.');

  if (applyChanges) {
    await commitInChunks(db, operations);
    if (migratedLegacyProductCount > 0) {
      await legacyStoreRef.update({ products: FieldValue.delete() });
    }
  }
} catch (error) {
  console.error('Branch data migration failed:', error.message);
  process.exitCode = 1;
}
