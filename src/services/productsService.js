import { optimizeProductImage } from '../utils/image';
import { readDocument, updateDocument, uid } from '../lib/localStore';

function nowIso() {
  return new Date().toISOString();
}

function roundPrice(value) {
  return Number(Number(value).toFixed(2));
}

function attachCategory(product, categories) {
  const category = categories.find((c) => c.id === product.category_id);
  return {
    ...product,
    category: category
      ? { id: category.id, name: category.name, slug: category.slug }
      : null,
  };
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Resize/compress then store the image inline as a data URL. Everything stays
 * on the device, so no storage bucket or server is involved.
 */
export async function uploadProductImage(file) {
  const optimized = await optimizeProductImage(file);
  const dataUrl = await fileToDataUrl(optimized);
  return { imageUrl: dataUrl, imagePath: null };
}

// Kept for API compatibility — images now live inside the product record.
export async function removeStorageImage() {
  return undefined;
}

export async function fetchProducts() {
  const doc = await readDocument();
  return [...doc.products]
    .map((product) => attachCategory(product, doc.categories))
    .sort(
      (a, b) =>
        new Date(b.price_updated_at || b.updated_at || 0).getTime() -
        new Date(a.price_updated_at || a.updated_at || 0).getTime()
    );
}

export async function fetchProductById(id) {
  const doc = await readDocument();
  const product = doc.products.find((p) => p.id === id);
  if (!product) return null;
  return attachCategory(product, doc.categories);
}

function validateInput({ name, price, categoryId }) {
  const trimmedName = String(name || '').trim();
  const numericPrice = Number(price);

  if (!trimmedName) throw new Error('Product name is required.');
  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new Error('Please enter a valid price in PHP (0 or higher).');
  }
  if (!categoryId) throw new Error('Please select a category.');

  return { trimmedName, numericPrice: roundPrice(numericPrice) };
}

export async function createProduct({
  name,
  price,
  categoryId,
  description,
  isFeatured = false,
  imageFile = null,
}) {
  const { trimmedName, numericPrice } = validateInput({ name, price, categoryId });

  let imageUrl = null;
  if (imageFile) {
    const uploaded = await uploadProductImage(imageFile);
    imageUrl = uploaded.imageUrl;
  }

  return updateDocument((doc) => {
    if (!doc.categories.some((c) => c.id === categoryId)) {
      throw new Error('Please select a valid category.');
    }

    const timestamp = nowIso();
    const product = {
      id: uid(),
      name: trimmedName,
      description: description?.trim() || null,
      price: numericPrice,
      category_id: categoryId,
      image_url: imageUrl,
      image_path: null,
      is_featured: Boolean(isFeatured),
      is_published: true,
      price_updated_at: timestamp,
      created_at: timestamp,
      updated_at: timestamp,
    };

    doc.products.push(product);
    return attachCategory(product, doc.categories);
  });
}

export async function updateProduct(
  existingProduct,
  {
    name,
    price,
    categoryId,
    description,
    isFeatured = false,
    imageFile = null,
    removeExistingImage = false,
  }
) {
  if (!existingProduct?.id) throw new Error('Product not found.');
  const { trimmedName, numericPrice } = validateInput({ name, price, categoryId });

  let uploadedImageUrl = null;
  if (imageFile) {
    const uploaded = await uploadProductImage(imageFile);
    uploadedImageUrl = uploaded.imageUrl;
  }

  return updateDocument((doc) => {
    const index = doc.products.findIndex((p) => p.id === existingProduct.id);
    if (index === -1) throw new Error('Product not found.');
    if (!doc.categories.some((c) => c.id === categoryId)) {
      throw new Error('Please select a valid category.');
    }

    const current = doc.products[index];
    const timestamp = nowIso();
    const priceChanged = roundPrice(current.price) !== numericPrice;

    let nextImageUrl = current.image_url;
    if (uploadedImageUrl) {
      nextImageUrl = uploadedImageUrl;
    } else if (removeExistingImage) {
      nextImageUrl = null;
    }

    const updated = {
      ...current,
      name: trimmedName,
      description: description?.trim() || null,
      price: numericPrice,
      category_id: categoryId,
      image_url: nextImageUrl,
      image_path: null,
      is_featured: Boolean(isFeatured),
      updated_at: timestamp,
      price_updated_at: priceChanged ? timestamp : current.price_updated_at,
    };

    doc.products[index] = updated;

    if (priceChanged) {
      doc.priceHistory.push({
        id: uid(),
        product_id: updated.id,
        product_name: trimmedName,
        previous_price: roundPrice(current.price),
        new_price: numericPrice,
        changed_by: null,
        changed_at: timestamp,
      });
    }

    return attachCategory(updated, doc.categories);
  });
}

export async function deleteProduct(product) {
  if (!product?.id) return;
  return updateDocument((doc) => {
    doc.products = doc.products.filter((p) => p.id !== product.id);
    doc.priceHistory = doc.priceHistory.filter((h) => h.product_id !== product.id);
  });
}

export async function fetchPriceHistory(limit = 100) {
  const doc = await readDocument();
  return [...doc.priceHistory]
    .sort(
      (a, b) =>
        new Date(b.changed_at || 0).getTime() - new Date(a.changed_at || 0).getTime()
    )
    .slice(0, limit);
}
