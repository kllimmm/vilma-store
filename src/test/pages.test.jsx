import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CategoriesManager } from '../components/admin/CategoriesManager';
import { PrintablePriceList } from '../components/catalog/PrintablePriceList';

describe('CategoriesManager', () => {
  it('prevents deleting categories that still contain products and supports adding new ones', async () => {
    const onCreateCategory = vi.fn().mockResolvedValue(undefined);

    render(
      <CategoriesManager
        categories={[
          { id: 'cat-1', name: 'Canned Goods', slug: 'canned-goods' },
          { id: 'cat-2', name: 'Empty Category', slug: 'empty-category' },
        ]}
        products={[{ id: 'p1', category_id: 'cat-1' }]}
        onCreateCategory={onCreateCategory}
        onUpdateCategory={vi.fn()}
        onDeleteCategory={vi.fn()}
      />
    );

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    expect(deleteButtons[0]).toBeDisabled();
    expect(deleteButtons[1]).toBeEnabled();

    const input = screen.getByPlaceholderText(/add a new category/i);
    fireEvent.change(input, { target: { value: 'Cooking Oil' } });
    fireEvent.submit(input.closest('form'));

    await waitFor(() => {
      expect(onCreateCategory).toHaveBeenCalledWith('Cooking Oil', 3);
      expect(input).toHaveValue('');
    });
  });
});

describe('PrintablePriceList', () => {
  it('renders printable table rows with PHP prices', () => {
    render(
      <PrintablePriceList
        products={[
          {
            id: 'p1',
            name: 'SkyFlakes Crackers',
            price: 65,
            is_featured: true,
            category: { name: 'Biscuits and Bread' },
            updated_at: '2026-12-14T08:00:00Z',
          },
        ]}
        activeCategoryName="Biscuits and Bread"
      />
    );

    expect(
      screen.getByText('Vilma Store — Official Price Reference')
    ).toBeInTheDocument();
    expect(screen.getByText('SkyFlakes Crackers ★')).toBeInTheDocument();
    expect(screen.getByText('₱65.00')).toBeInTheDocument();
  });
});
