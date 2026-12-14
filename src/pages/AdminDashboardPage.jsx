import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, ExternalLink, History, Package, Plus, Tags } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { useToast } from '../hooks/useToast';
import {
  createProduct,
  deleteProduct,
  fetchPriceHistory,
  updateProduct,
} from '../services/productsService';
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from '../services/categoriesService';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { AdminStats } from '../components/admin/AdminStats';
import { ProductsTable } from '../components/admin/ProductsTable';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { CategoriesManager } from '../components/admin/CategoriesManager';
import { PriceHistoryPanel } from '../components/admin/PriceHistoryPanel';
import { BackupPanel } from '../components/admin/BackupPanel';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { LoadingSpinner } from '../components/common/LoadingState';
import { ErrorBanner } from '../components/common/ErrorBanner';

export function AdminDashboardPage() {
  const { products, categories, loading: catalogLoading, error, refresh } = useCatalog();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('products');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);

  const [priceHistory, setPriceHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadPriceHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const data = await fetchPriceHistory();
      setPriceHistory(data);
    } catch (err) {
      showToast(err.message || 'Unable to load price history.', 'error');
    } finally {
      setHistoryLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadPriceHistory();
  }, [loadPriceHistory]);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleSaveProduct = async (values) => {
    setSavingProduct(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct, values);
        showToast(`Updated "${values.name}"`, 'success');
      } else {
        await createProduct(values);
        showToast(`Added "${values.name}" to catalog`, 'success');
      }
      setFormOpen(false);
      setEditingProduct(null);
      await Promise.all([refresh(), loadPriceHistory()]);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleConfirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeletingProduct(true);
    try {
      await deleteProduct(deleteTarget);
      showToast(`Deleted "${deleteTarget.name}"`, 'info');
      setDeleteTarget(null);
      await Promise.all([refresh(), loadPriceHistory()]);
    } catch (err) {
      showToast(err.message || 'Failed to delete product.', 'error');
    } finally {
      setDeletingProduct(false);
    }
  };

  const handleCreateCategory = async (name, sortOrder) => {
    try {
      await createCategory(name, sortOrder);
      showToast(`Added category "${name}"`, 'success');
      await refresh();
    } catch (err) {
      showToast(err.message || 'Could not add category.', 'error');
      throw err;
    }
  };

  const handleUpdateCategory = async (id, name) => {
    try {
      await updateCategory(id, name);
      showToast(`Renamed category to "${name}"`, 'success');
      await refresh();
    } catch (err) {
      showToast(err.message || 'Could not update category.', 'error');
      throw err;
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await deleteCategory(id);
      showToast('Category deleted', 'info');
      await refresh();
    } catch (err) {
      showToast(err.message || 'Could not delete category.', 'error');
      throw err;
    }
  };

  const handleDataRestored = async () => {
    await Promise.all([refresh(), loadPriceHistory()]);
  };

  const tabs = [
    { id: 'products', label: 'Products', icon: Package, count: products.length },
    { id: 'categories', label: 'Categories', icon: Tags, count: categories.length },
    { id: 'history', label: 'Price History', icon: History, count: priceHistory.length },
    { id: 'backup', label: 'Backup & Transfer', icon: Database, count: null },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Store Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Add products, organize categories, and back up your data to move it to
              another device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>

            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ExternalLink className="h-4 w-4 text-[#2563EB]" />
              Public Catalog
            </Link>
          </div>
        </div>

        {error && <ErrorBanner message={error} onRetry={refresh} />}

        {/* Stats */}
        <AdminStats products={products} categories={categories} />

        {/* Segmented Navigation Tabs */}
        <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Panel */}
        {catalogLoading ? (
          <LoadingSpinner label="Loading store inventory..." />
        ) : activeTab === 'products' ? (
          <ProductsTable
            products={products}
            categories={categories}
            onEdit={handleOpenEdit}
            onDelete={setDeleteTarget}
            onAddNew={handleOpenAdd}
          />
        ) : activeTab === 'categories' ? (
          <CategoriesManager
            categories={categories}
            products={products}
            onCreateCategory={handleCreateCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        ) : activeTab === 'history' ? (
          <PriceHistoryPanel
            history={priceHistory}
            loading={historyLoading}
            onRefresh={loadPriceHistory}
          />
        ) : (
          <BackupPanel onDataChanged={handleDataRestored} />
        )}
      </main>

      <ProductFormModal
        open={formOpen}
        product={editingProduct}
        categories={categories}
        saving={savingProduct}
        onClose={() => {
          setFormOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSaveProduct}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the Vilma Store catalog?`}
        confirmLabel="Delete Product"
        loading={deletingProduct}
        onConfirm={handleConfirmDeleteProduct}
        onCancel={() => setDeleteTarget(null)}
      />

      <Footer />
    </div>
  );
}
