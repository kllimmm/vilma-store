/**
 * Local-first data store for Vilma Store.
 *
 * All data (products, categories, price history) lives in the browser only —
 * IndexedDB when available, with a localStorage fallback (and for tests/jsdom).
 * Nothing is sent to a server. Backups can be exported/imported as JSON so the
 * same data can be moved to another device.
 */

const DB_NAME = 'vilma-store';
const DB_VERSION = 1;
const STORE_NAME = 'state';
const DOC_KEY = 'catalog';
const LS_KEY = 'vilma-store-data-v1';
export const SCHEMA_VERSION = 1;
export const APP_ID = 'vilma-store';

export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso() {
  return new Date().toISOString();
}

const PREDEFINED_CATEGORIES = [
  'Canned Goods',
  'Beverages',
  'Snacks',
  'Biscuits and Bread',
  'Instant Noodles',
  'Condiments',
  'Rice and Grains',
  'Personal Care',
  'Household Supplies',
  'Frozen Products',
  'School Supplies',
  'Other Products',
];

function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function seedCategories() {
  const createdAt = nowIso();
  return PREDEFINED_CATEGORIES.map((name, index) => ({
    id: uid(),
    name,
    slug: slugify(name),
    sort_order: index + 1,
    created_at: createdAt,
    updated_at: createdAt,
  }));
}

function emptyDocument() {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: nowIso(),
    products: [],
    categories: seedCategories(),
    priceHistory: [],
  };
}

function clone(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      /* fall through */
    }
  }
  return JSON.parse(JSON.stringify(value));
}

/**
 * Make sure a document has every expected array/field without reseeding
 * (so an intentionally emptied catalog stays empty).
 */
function normalize(doc) {
  const base = doc && typeof doc === 'object' ? doc : {};
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: base.updatedAt || nowIso(),
    products: Array.isArray(base.products) ? base.products : [],
    categories: Array.isArray(base.categories) ? base.categories : [],
    priceHistory: Array.isArray(base.priceHistory) ? base.priceHistory : [],
  };
}

/* -------------------------------------------------------------------------- */
/* Storage backend (IndexedDB with localStorage fallback)                     */
/* -------------------------------------------------------------------------- */

let dbPromise = null;

function getDatabase() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function readFromIndexedDb(db) {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(DOC_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function writeToIndexedDb(db, doc) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(doc, DOC_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Could not save data.'));
      tx.onabort = () => reject(tx.error || new Error('Could not save data.'));
    } catch (err) {
      reject(err);
    }
  });
}

function readFromLocalStorage() {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeToLocalStorage(doc) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(doc));
  } catch (err) {
    throw new Error(
      'Could not save data to browser storage. It may be full — try removing large images or exporting a backup.'
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Read the whole catalog document. Seeds default categories on first run.
 */
export async function readDocument() {
  const db = await getDatabase();

  if (db) {
    const existing = await readFromIndexedDb(db);
    if (existing) return normalize(existing);
  } else {
    const existing = readFromLocalStorage();
    if (existing) return normalize(existing);
  }

  const seeded = emptyDocument();
  await writeDocument(seeded);
  return seeded;
}

async function writeDocument(doc) {
  const payload = { ...normalize(doc), updatedAt: nowIso() };
  const db = await getDatabase();
  if (db) {
    await writeToIndexedDb(db, payload);
  } else {
    writeToLocalStorage(payload);
  }
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
  }
  return payload;
}

/**
 * Read, mutate, and persist the document in one step.
 * `mutator` receives a writable copy and its return value is passed back.
 */
export async function updateDocument(mutator) {
  const current = await readDocument();
  const draft = clone(current);
  const result = await mutator(draft);
  await writeDocument(draft);
  return result;
}

/**
 * A frozen snapshot of the catalog for rendering.
 */
export async function readSnapshot() {
  return readDocument();
}

/**
 * Build a portable backup object.
 */
export async function buildBackup() {
  const doc = await readDocument();
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: nowIso(),
    categories: doc.categories,
    products: doc.products,
    priceHistory: doc.priceHistory,
  };
}

function extractPayload(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('That backup file is not valid JSON data.');
  }
  const source = input.data && typeof input.data === 'object' ? input.data : input;
  const products = Array.isArray(source.products) ? source.products : null;
  const categories = Array.isArray(source.categories) ? source.categories : null;
  const priceHistory = Array.isArray(source.priceHistory)
    ? source.priceHistory
    : Array.isArray(source.price_history)
      ? source.price_history
      : [];

  if (!products && !categories) {
    throw new Error(
      'This backup is missing products and categories. Make sure you selected a Vilma Store backup file.'
    );
  }

  return {
    products: products || [],
    categories: categories || [],
    priceHistory,
  };
}

/**
 * Import a backup object. mode = 'replace' (default) or 'merge'.
 * Returns the counts that were written.
 */
export async function importBackup(input, mode = 'replace') {
  const incoming = extractPayload(input);

  const result = await updateDocument((doc) => {
    if (mode === 'merge') {
      const categoryMap = new Map(doc.categories.map((c) => [c.id, c]));
      incoming.categories.forEach((cat) => {
        if (cat && cat.id) categoryMap.set(cat.id, cat);
      });
      doc.categories = Array.from(categoryMap.values());
      doc.categories.sort(
        (a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999)
      );

      const productMap = new Map(doc.products.map((p) => [p.id, p]));
      incoming.products.forEach((product) => {
        if (product && product.id) productMap.set(product.id, product);
      });
      doc.products = Array.from(productMap.values());

      const historyMap = new Map(doc.priceHistory.map((h) => [h.id, h]));
      incoming.priceHistory.forEach((entry) => {
        if (entry && entry.id) historyMap.set(entry.id, entry);
      });
      doc.priceHistory = Array.from(historyMap.values());
    } else {
      doc.categories = incoming.categories;
      doc.products = incoming.products;
      doc.priceHistory = incoming.priceHistory;
    }
    return {
      products: doc.products.length,
      categories: doc.categories.length,
      priceHistory: doc.priceHistory.length,
    };
  });

  return result;
}

/**
 * Wipe everything and start again with the default categories.
 */
export async function clearAllData() {
  const fresh = emptyDocument();
  await writeDocument(fresh);
  return fresh;
}
