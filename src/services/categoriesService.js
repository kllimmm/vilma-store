import { slugify } from '../utils/format';
import { readDocument, updateDocument, uid } from '../lib/localStore';

export async function fetchCategories() {
  const doc = await readDocument();
  return [...doc.categories].sort(
    (a, b) =>
      (a.sort_order ?? 999) - (b.sort_order ?? 999) ||
      String(a.name || '').localeCompare(String(b.name || ''), undefined, {
        sensitivity: 'base',
      })
  );
}

export async function createCategory(name, sortOrder = 99) {
  const trimmed = String(name || '').trim();
  if (!trimmed) throw new Error('Category name is required.');

  const slug = slugify(trimmed);
  if (!slug) throw new Error('Category name must include letters or numbers.');

  return updateDocument((doc) => {
    if (doc.categories.some((c) => c.slug === slug)) {
      throw new Error('A category with that name already exists.');
    }
    const timestamp = new Date().toISOString();
    const category = {
      id: uid(),
      name: trimmed,
      slug,
      sort_order: Number(sortOrder) || 99,
      created_at: timestamp,
      updated_at: timestamp,
    };
    doc.categories.push(category);
    return category;
  });
}

export async function updateCategory(id, name) {
  const trimmed = String(name || '').trim();
  if (!trimmed) throw new Error('Category name is required.');

  const slug = slugify(trimmed);
  if (!slug) throw new Error('Category name must include letters or numbers.');

  return updateDocument((doc) => {
    const category = doc.categories.find((c) => c.id === id);
    if (!category) throw new Error('Category not found.');

    if (doc.categories.some((c) => c.id !== id && c.slug === slug)) {
      throw new Error('Another category already uses that name.');
    }

    category.name = trimmed;
    category.slug = slug;
    category.updated_at = new Date().toISOString();
    return category;
  });
}

export async function deleteCategory(id) {
  return updateDocument((doc) => {
    const inUse = doc.products.some((p) => p.category_id === id);
    if (inUse) {
      throw new Error(
        'Cannot delete this category while products are still assigned to it. Reassign or delete those products first.'
      );
    }
    doc.categories = doc.categories.filter((c) => c.id !== id);
  });
}
