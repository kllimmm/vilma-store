export const SORT_OPTIONS = [
  { value: 'updated_desc', label: 'Recently Updated' },
  { value: 'name_asc', label: 'Alphabetical (A–Z)' },
  { value: 'name_desc', label: 'Alphabetical (Z–A)' },
  { value: 'price_asc', label: 'Lowest Price' },
  { value: 'price_desc', label: 'Highest Price' },
  { value: 'newest', label: 'Recently Added' },
];

/**
 * Filter and sort products in real time by search query, category ID, and sort key.
 */
export function filterAndSortProducts(
  products,
  { searchQuery = '', categoryId = 'all', sortBy = 'updated_desc', featuredOnly = false } = {}
) {
  const query = searchQuery.trim().toLowerCase();

  const filtered = (products || []).filter((product) => {
    if (categoryId && categoryId !== 'all' && product.category_id !== categoryId) {
      return false;
    }
    if (featuredOnly && !product.is_featured) {
      return false;
    }
    if (query) {
      const nameMatch = (product.name || '').toLowerCase().includes(query);
      const descMatch = (product.description || '').toLowerCase().includes(query);
      const catMatch = (product.category?.name || '').toLowerCase().includes(query);
      return nameMatch || descMatch || catMatch;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'name_asc':
        return (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' });
      case 'name_desc':
        return (b.name || '').localeCompare(a.name || '', undefined, { sensitivity: 'base' });
      case 'price_asc':
        return Number(a.price) - Number(b.price);
      case 'price_desc':
        return Number(b.price) - Number(a.price);
      case 'newest':
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      case 'updated_desc':
      default: {
        const bTime = new Date(b.price_updated_at || b.updated_at || 0).getTime();
        const aTime = new Date(a.price_updated_at || a.updated_at || 0).getTime();
        return bTime - aTime;
      }
    }
  });

  return sorted;
}

/**
 * Return up to `limit` most recently added products.
 */
export function getRecentlyAddedProducts(products, limit = 4) {
  return [...(products || [])]
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .slice(0, limit);
}

/**
 * Return up to `limit` most recently updated products (prioritizing items updated after creation).
 */
export function getRecentlyUpdatedProducts(products, limit = 4) {
  const modified = (products || []).filter((p) => {
    const createdMs = new Date(p.created_at || 0).getTime();
    const updatedMs = new Date(p.price_updated_at || p.updated_at || 0).getTime();
    return updatedMs - createdMs > 60 * 1000;
  });

  const source = modified.length > 0 ? modified : products || [];
  return [...source]
    .sort((a, b) => {
      const bTime = new Date(b.price_updated_at || b.updated_at || 0).getTime();
      const aTime = new Date(a.price_updated_at || a.updated_at || 0).getTime();
      return bTime - aTime;
    })
    .slice(0, limit);
}
