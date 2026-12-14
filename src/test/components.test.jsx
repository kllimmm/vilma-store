import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../hooks/useToast';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { HomePage } from '../pages/HomePage';

const MOCK_CATEGORIES = [
  { id: 'cat-1', name: 'Canned Goods', slug: 'canned-goods' },
  { id: 'cat-2', name: 'Beverages', slug: 'beverages' },
];

const MOCK_PRODUCTS = [
  {
    id: 'prod-1',
    name: '555 Sardines 155g',
    description: 'Easy open tin',
    price: 26,
    category_id: 'cat-1',
    category: { id: 'cat-1', name: 'Canned Goods', slug: 'canned-goods' },
    is_featured: true,
    created_at: '2026-12-01T08:00:00Z',
    updated_at: '2026-12-13T10:00:00Z',
    price_updated_at: '2026-12-13T10:00:00Z',
  },
  {
    id: 'prod-2',
    name: 'Coca-Cola Mismo 295ml',
    description: 'Cold bottle',
    price: 20,
    category_id: 'cat-2',
    category: { id: 'cat-2', name: 'Beverages', slug: 'beverages' },
    is_featured: false,
    created_at: '2026-12-14T08:00:00Z',
    updated_at: '2026-12-14T08:00:00Z',
    price_updated_at: '2026-12-14T08:00:00Z',
  },
];

vi.mock('../hooks/useCatalog', () => ({
  useCatalog: () => ({
    products: MOCK_PRODUCTS,
    categories: MOCK_CATEGORIES,
    loading: false,
    error: null,
    refresh: vi.fn(),
  }),
}));

describe('HomePage catalog experience', () => {
  it('renders header, search bar, categories, and filters products in real time', () => {
    render(
      <ToastProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ToastProvider>
    );

    expect(screen.getByText(/organized and easy/i)).toBeInTheDocument();
    expect(screen.getAllByText('Tap any product to edit instantly').length).toBeGreaterThan(0);
    expect(screen.getAllByText('555 Sardines 155g').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Coca-Cola Mismo 295ml').length).toBeGreaterThan(0);

    const searchInput = screen.getByLabelText('Search products');
    fireEvent.change(searchInput, { target: { value: 'Coca-Cola' } });

    expect(
      screen.getByText(
        (_, node) =>
          node?.tagName === 'SPAN' && node.textContent === 'Showing 1 product'
      )
    ).toBeInTheDocument();
    expect(screen.queryByText('555 Sardines 155g')).not.toBeInTheDocument();

    const clearBtns = screen.getAllByRole('button', { name: /clear filters/i });
    fireEvent.click(clearBtns[clearBtns.length - 1]);

    expect(
      screen.getByText(
        (_, node) =>
          node?.tagName === 'SPAN' && node.textContent === 'Showing 2 products'
      )
    ).toBeInTheDocument();
  });

  it('shows friendly no-results message when search matches nothing', () => {
    render(
      <ToastProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ToastProvider>
    );

    const searchInput = screen.getByLabelText('Search products');
    fireEvent.change(searchInput, { target: { value: 'nonexistent-item-xyz' } });

    expect(screen.getByText('No matching products found')).toBeInTheDocument();
  });
});

describe('ProductFormModal', () => {
  it('validates and submits new product details', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <ProductFormModal
        open={true}
        product={null}
        categories={MOCK_CATEGORIES}
        saving={false}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/product name/i), {
      target: { value: 'Lucky Me! Beef 55g' },
    });
    fireEvent.change(screen.getByLabelText(/price \(₱ php\)/i), {
      target: { value: '12.50' },
    });
    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: 'cat-2' },
    });

    fireEvent.submit(screen.getByRole('button', { name: /add product/i }).closest('form'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Lucky Me! Beef 55g',
        price: 12.5,
        categoryId: 'cat-2',
      })
    );
  });
});
