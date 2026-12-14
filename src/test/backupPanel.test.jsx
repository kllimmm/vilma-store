import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ToastProvider } from '../hooks/useToast';
import { BackupPanel } from '../components/admin/BackupPanel';
import { clearAllData, readSnapshot } from '../lib/localStore';

describe('BackupPanel export and import', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await clearAllData();
  });

  it('imports pasted JSON backup and saves products onto the device', async () => {
    const onDataChanged = vi.fn().mockResolvedValue(undefined);
    const payload = JSON.stringify({
      app: 'vilma-store',
      schemaVersion: 1,
      categories: [
        { id: 'cat-1', name: 'Snacks', slug: 'snacks', sort_order: 1 },
      ],
      products: [
        {
          id: 'prod-1',
          name: 'Piattos Cheese 40g',
          price: 18,
          category_id: 'cat-1',
        },
      ],
      priceHistory: [],
    });

    render(
      <ToastProvider>
        <BackupPanel onDataChanged={onDataChanged} />
      </ToastProvider>
    );

    const textarea = await screen.findByPlaceholderText(/paste copied vilma store data/i);
    fireEvent.change(textarea, { target: { value: payload } });
    fireEvent.click(screen.getByRole('button', { name: /import data/i }));

    await waitFor(async () => {
      expect(onDataChanged).toHaveBeenCalled();
      const snapshot = await readSnapshot();
      expect(snapshot.products).toHaveLength(1);
      expect(snapshot.products[0].name).toBe('Piattos Cheese 40g');
    });
  });

  it('downloads a JSON backup file when clicked', async () => {
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    URL.revokeObjectURL = vi.fn();

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    try {
      render(
        <ToastProvider>
          <BackupPanel />
        </ToastProvider>
      );

      fireEvent.click(
        await screen.findByRole('button', { name: /download backup file/i })
      );

      await waitFor(() => {
        expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
        expect(clickSpy).toHaveBeenCalledTimes(1);
      });
    } finally {
      clickSpy.mockRestore();
      URL.createObjectURL = originalCreateObjectURL;
      URL.revokeObjectURL = originalRevokeObjectURL;
    }
  });
});
