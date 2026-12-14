import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

    expect(
      screen.getByText('No matching products found')
    ).toBeInTheDocument();
  });

  it('opens product immediately in edit mode when clicked', () => {
    render(
      <ToastProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /edit 555 sardines 155g/i }));

    expect(screen.getByRole('heading', { name: 'Edit Product' })).toBeInTheDocument();
    expect(screen.getByLabelText(/product name/i)).toHaveValue('555 Sardines 155g');
  });
});

describe('ProductFormModal', () => {
  const originalMediaDevices = navigator.mediaDevices;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-captured-photo');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: originalMediaDevices,
    });
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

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

  it('allows taking a product picture via camera in edit mode and submits the captured image', async () => {
    const stopTrack = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: stopTrack }],
    };
    const getUserMedia = vi.fn().mockResolvedValue(mockStream);

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });

    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName, options) => {
      const el = originalCreateElement(tagName, options);
      if (tagName === 'canvas') {
        el.getContext = vi.fn(() => ({ drawImage: vi.fn() }));
        el.toBlob = vi.fn((cb) => {
          cb(new Blob(['captured-bytes'], { type: 'image/jpeg' }));
        });
      }
      return el;
    });

    const onSubmit = vi.fn().mockResolvedValue(undefined);

    const { container } = render(
      <ProductFormModal
        open={true}
        product={MOCK_PRODUCTS[0]}
        categories={MOCK_CATEGORIES}
        saving={false}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /take photo/i }));

    await waitFor(() => {
      expect(getUserMedia).toHaveBeenCalledWith({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
    });

    const video = container.querySelector('video');
    expect(video).toBeInTheDocument();
    Object.defineProperty(video, 'videoWidth', { configurable: true, value: 640 });
    Object.defineProperty(video, 'videoHeight', { configurable: true, value: 480 });
    fireEvent.loadedMetadata(video);

    const captureButton = screen.getByRole('button', { name: /capture photo/i });
    expect(captureButton).toBeEnabled();
    fireEvent.click(captureButton);

    await waitFor(() => {
      expect(stopTrack).toHaveBeenCalled();
      expect(screen.getByAltText('Product preview')).toHaveAttribute(
        'src',
        'blob:mock-captured-photo'
      );
    });

    fireEvent.submit(screen.getByRole('button', { name: /save changes/i }).closest('form'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: '555 Sardines 155g',
        imageFile: expect.any(File),
        removeExistingImage: false,
      })
    );
    expect(onSubmit.mock.calls[0][0].imageFile.type).toBe('image/jpeg');
  });

  it('falls back to device camera capture input when getUserMedia is unavailable', () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    });

    const onSubmit = vi.fn().mockResolvedValue(undefined);

    const { container } = render(
      <ProductFormModal
        open={true}
        product={MOCK_PRODUCTS[0]}
        categories={MOCK_CATEGORIES}
        saving={false}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    const captureInput = container.querySelector('input[capture="environment"]');
    expect(captureInput).toBeInTheDocument();
    const clickSpy = vi.spyOn(captureInput, 'click');

    fireEvent.click(screen.getByRole('button', { name: /take photo/i }));
    expect(clickSpy).toHaveBeenCalled();

    const capturedFile = new File(['photo'], 'camera.jpg', { type: 'image/jpeg' });
    fireEvent.change(captureInput, { target: { files: [capturedFile] } });

    fireEvent.submit(screen.getByRole('button', { name: /save changes/i }).closest('form'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        imageFile: capturedFile,
      })
    );
  });

  it('shows a clear error when camera access is denied', async () => {
    const deniedError = new Error('Permission denied');
    deniedError.name = 'NotAllowedError';
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockRejectedValue(deniedError) },
    });

    render(
      <ProductFormModal
        open={true}
        product={MOCK_PRODUCTS[0]}
        categories={MOCK_CATEGORIES}
        saving={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /take photo/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /camera access was denied/i
    );
  });

  it('supports quick price nudge buttons and Escape key to close', () => {
    const onClose = vi.fn();

    render(
      <ProductFormModal
        open={true}
        product={MOCK_PRODUCTS[0]}
        categories={MOCK_CATEGORIES}
        saving={false}
        onClose={onClose}
        onSubmit={vi.fn()}
      />
    );

    const priceInput = screen.getByLabelText(/price \(₱ php\)/i);
    expect(priceInput).toHaveValue(26);

    fireEvent.click(screen.getByRole('button', { name: '+₱5' }));
    expect(priceInput).toHaveValue(31);

    fireEvent.click(screen.getByRole('button', { name: '-₱1' }));
    expect(priceInput).toHaveValue(30);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
