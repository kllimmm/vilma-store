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

  it('seeds the default categories and starter products on first read', async () => {
    const categories = await fetchCategories();
    expect(categories).toHaveLength(12);
    expect(categories[0].name).toBe('Canned Goods');

    const products = await fetchProducts();
    expect(products.length).toBeGreaterThan(200);
    expect(products.some((p) => p.name === 'Lucky Me! Pancit Canton Original 60g')).toBe(true);
    expect(products.some((p) => p.name === 'Coke Mismo 290ml')).toBe(true);
  });

  it('creates products and records price history when the price changes', async () => {
    const categories = await fetchCategories();
    const before = (await fetchProducts()).length;
    const created = await createProduct({
      name: 'Test Sardines 155g',
      price: 24,
      categoryId: categories[0].id,
    });
    expect(created.category.name).toBe('Canned Goods');

    const products = await fetchProducts();
    expect(products).toHaveLength(before + 1);
    const added = products.find((p) => p.id === created.id);
    expect(added).toBeTruthy();

    await updateProduct(added, {
      name: 'Test Sardines 155g',
      price: 26,
      categoryId: categories[0].id,
    });

    const history = await fetchPriceHistory();
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ previous_price: 24, new_price: 26 });
  });

  it('exports a backup and restores it on the same device', async () => {
    const backup = await buildBackup();
    expect(backup.products.length).toBeGreaterThan(200);
    expect(backup.categories.length).toBe(12);

    const replacement = {
      ...backup,
      products: [backup.products[0]],
      priceHistory: [],
    };

    await importBackup(JSON.parse(JSON.stringify(replacement)), 'replace');
    const restored = await fetchProducts();
    expect(restored).toHaveLength(1);
    expect(restored[0].name).toBe(replacement.products[0].name);

    await clearAllData();
    const reset = await fetchProducts();
    expect(reset.length).toBeGreaterThan(200);
  });
});
