import { beforeEach, describe, expect, it } from 'vitest';
import { fetchCategories } from '../services/categoriesService';
import {
  createProduct,
  fetchPriceHistory,
  fetchProducts,
  updateProduct,
} from '../services/productsService';
import { buildBackup, clearAllData, importBackup } from '../lib/localStore';

describe('local-first store', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds the default categories on first read', async () => {
    const categories = await fetchCategories();
    expect(categories).toHaveLength(12);
    expect(categories[0].name).toBe('Canned Goods');
  });

  it('creates products and records price history when the price changes', async () => {
    const categories = await fetchCategories();
    const created = await createProduct({
      name: '555 Sardines 155g',
      price: 24,
      categoryId: categories[0].id,
    });
    expect(created.category.name).toBe('Canned Goods');

    const products = await fetchProducts();
    expect(products).toHaveLength(1);

    await updateProduct(products[0], {
      name: '555 Sardines 155g',
      price: 26,
      categoryId: categories[0].id,
    });

    const history = await fetchPriceHistory();
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ previous_price: 24, new_price: 26 });
  });

  it('exports a backup and restores it on the same device', async () => {
    const categories = await fetchCategories();
    await createProduct({
      name: 'SkyFlakes Crackers',
      price: 8,
      categoryId: categories[0].id,
    });

    const backup = await buildBackup();
    expect(backup.products).toHaveLength(1);
    expect(backup.categories.length).toBeGreaterThan(0);

    await clearAllData();
    expect(await fetchProducts()).toHaveLength(0);

    await importBackup(JSON.parse(JSON.stringify(backup)), 'replace');
    const restored = await fetchProducts();
    expect(restored).toHaveLength(1);
    expect(restored[0].name).toBe('SkyFlakes Crackers');
  });
});
