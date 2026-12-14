import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../hooks/useToast';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';

const mockRefresh = vi.fn().mockResolvedValue(undefined);
const mockFetchPriceHistory = vi.fn().mockResolvedValue([
  {
    id: 'ph-1',
    product_id: 'prod-1',
    product_name: '555 Sardines 155g',
    previous_price: 24,
    new_price: 26,
    changed_at: '2026-12-13T10:00:00Z',
  },
]);

vi.mock('../hooks/useCatalog', () => ({
  useCatalog: () => ({
    products: [
      {
        id: 'prod-1',
        name: '555 Sardines 155g',
        price: 26,
        category_id: 'cat-1',
        category: { id: 'cat-1', name: 'Canned Goods' },
        is_featured: true,
        created_at: '2026-12-01T08:00:00Z',
        updated_at: '2026-12-13T10:00:00Z',
        price_updated_at: '2026-12-13T10:00:00Z',
      },
    ],
    categories: [{ id: 'cat-1', name: 'Canned Goods', slug: 'canned-goods' }],
    loading: false,
    error: null,
    refresh: mockRefresh,
  }),
}));

vi.mock('../services/productsService', () => ({
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn().mockResolvedValue(undefined),
  fetchPriceHistory: (...args) => mockFetchPriceHistory(...args),
}));

vi.mock('../services/categoriesService', () => ({
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders dashboard tabs, stats, delete confirmation, and price history', async () => {
    render(
      <ToastProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <AdminDashboardPage />
        </MemoryRouter>
      </ToastProvider>
    );

    expect(
      await screen.findByRole('heading', { name: 'Store Dashboard' })
    ).toBeInTheDocument();
    expect(screen.getByText('Total Products')).toBeInTheDocument();
    expect(screen.getAllByText('555 Sardines 155g').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: /backup & transfer/i })
    ).toBeInTheDocument();

    // Wait for initial price history load to settle before triggering events
    await screen.findByRole('button', { name: /price history/i });

    // Open delete confirmation dialog
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[0]);
    expect(
      screen.getByRole('heading', { name: 'Delete Product' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

    // Switch to Price History tab
    fireEvent.click(screen.getByRole('button', { name: /price history/i }));
    expect(await screen.findByText('Price Change Log')).toBeInTheDocument();
    expect(screen.getByText('₱24.00')).toBeInTheDocument();
    expect(screen.getByText('₱26.00')).toBeInTheDocument();
  });
});
