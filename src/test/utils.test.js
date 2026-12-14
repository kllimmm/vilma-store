import { describe, expect, it } from 'vitest';
import {
  formatPeso,
  isRecentlyUpdated,
  slugify,
} from '../utils/format';
import {
  filterAndSortProducts,
  getRecentlyAddedProducts,
  getRecentlyUpdatedProducts,
} from '../utils/catalogFilter';
import { validateImageFile } from '../utils/image';

const SAMPLE_PRODUCTS = [
  {
    id: '1',
    name: '555 Sardines 155g',
    description: 'Canned sardines in tomato sauce',
    price: 26,
    category_id: 'cat-1',
    category: { id: 'cat-1', name: 'Canned Goods' },
    is_featured: true,
    created_at: '2026-12-01T08:00:00Z',
    updated_at: '2026-12-13T10:00:00Z',
    price_updated_at: '2026-12-13T10:00:00Z',
  },
  {
    id: '2',
    name: 'Coca-Cola Mismo 295ml',
    description: 'Single serve softdrink',
    price: 20,
    category_id: 'cat-2',
    category: { id: 'cat-2', name: 'Beverages' },
    is_featured: false,
    created_at: '2026-12-14T08:00:00Z',
    updated_at: '2026-12-14T08:00:00Z',
    price_updated_at: '2026-12-14T08:00:00Z',
  },
  {
    id: '3',
    name: 'Well-Milled Rice 1kg',
    description: 'Everyday white rice',
    price: 52.5,
    category_id: 'cat-3',
    category: { id: 'cat-3', name: 'Rice and Grains' },
    is_featured: true,
    created_at: '2026-12-10T08:00:00Z',
    updated_at: '2026-12-10T08:00:00Z',
    price_updated_at: '2026-12-10T08:00:00Z',
  },
];

describe('format utilities', () => {
  it('formats PHP currency with two decimals', () => {
    expect(formatPeso(26)).toBe('₱26.00');
    expect(formatPeso(1250.5)).toBe('₱1,250.50');
    expect(formatPeso('invalid')).toBe('₱0.00');
  });

  it('generates clean category slugs', () => {
    expect(slugify('Biscuits and Bread')).toBe('biscuits-and-bread');
    expect(slugify('Rice & Grains!')).toBe('rice-grains');
  });

  it('detects recently updated products only when modified after creation within window', () => {
    const ref = new Date('2026-12-14T12:00:00Z');
    expect(isRecentlyUpdated(SAMPLE_PRODUCTS[0], 7, ref)).toBe(true);
    expect(isRecentlyUpdated(SAMPLE_PRODUCTS[1], 7, ref)).toBe(false);
  });
});

describe('catalog filtering and sorting', () => {
  it('filters by search query across product name, description, and category', () => {
    const res = filterAndSortProducts(SAMPLE_PRODUCTS, { searchQuery: 'sardines' });
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe('1');
  });

  it('filters by category and featured flag', () => {
    const byCat = filterAndSortProducts(SAMPLE_PRODUCTS, { categoryId: 'cat-2' });
    expect(byCat.map((p) => p.id)).toEqual(['2']);

    const featured = filterAndSortProducts(SAMPLE_PRODUCTS, { featuredOnly: true });
    expect(featured.map((p) => p.id)).toEqual(['1', '3']);
  });

  it('sorts alphabetically, by lowest price, and by highest price', () => {
    expect(
      filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'name_asc' }).map((p) => p.id)
    ).toEqual(['1', '2', '3']);

    expect(
      filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'price_asc' }).map((p) => p.id)
    ).toEqual(['2', '1', '3']);

    expect(
      filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'price_desc' }).map((p) => p.id)
    ).toEqual(['3', '1', '2']);
  });

  it('returns recently added and recently updated highlights', () => {
    expect(getRecentlyAddedProducts(SAMPLE_PRODUCTS, 2).map((p) => p.id)).toEqual([
      '2',
      '3',
    ]);
    expect(getRecentlyUpdatedProducts(SAMPLE_PRODUCTS, 2).map((p) => p.id)).toEqual([
      '1',
    ]);
  });
});

describe('image validation', () => {
  it('accepts valid JPG/PNG/WebP images under 5MB', () => {
    const file = new File(['abc'], 'sardines.jpg', { type: 'image/jpeg' });
    expect(validateImageFile(file)).toEqual({ valid: true, error: null });
  });

  it('rejects unsupported types and oversized files', () => {
    const badType = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    expect(validateImageFile(badType).valid).toBe(false);

    const bigFile = new File([new Uint8Array(6 * 1024 * 1024)], 'huge.png', {
      type: 'image/png',
    });
    expect(validateImageFile(bigFile).valid).toBe(false);
  });
});
