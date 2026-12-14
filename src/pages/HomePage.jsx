import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, LayoutDashboard, Package, Printer, Search } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { useToast } from '../hooks/useToast';
import {
  filterAndSortProducts,
  getRecentlyAddedProducts,
  getRecentlyUpdatedProducts,
} from '../utils/catalogFilter';
import { updateProduct } from '../services/productsService';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { SearchFilterBar } from '../components/catalog/SearchFilterBar';
import { CategoryChips } from '../components/catalog/CategoryChips';
import { HighlightsSection } from '../components/catalog/HighlightsSection';
import { ProductCard } from '../components/catalog/ProductCard';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { PrintablePriceList } from '../components/catalog/PrintablePriceList';
import { CatalogSkeleton } from '../components/common/LoadingState';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';

export function HomePage() {
  const { products, categories, loading, error, refresh } = useCatalog();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [sortBy, setSortBy] = useState('updated_desc');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        searchQuery,
        categoryId,
        sortBy,
        featuredOnly,
      }),
    [products, searchQuery, categoryId, sortBy, featuredOnly]
  );

  const recentlyAdded = useMemo(
    () => getRecentlyAddedProducts(products, 3),
    [products]
  );
  const recentlyUpdated = useMemo(
    () => getRecentlyUpdatedProducts(products, 3),
    [products]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryId !== 'all' ||
    sortBy !== 'updated_desc' ||
    featuredOnly;

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryId('all');
    setSortBy('updated_desc');
    setFeaturedOnly(false);
  };

  const handleShare = async (product, url) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      showToast(`Link copied for "${product.name}"`, 'success');
    } catch {
      showToast('Could not copy link automatically. Please copy from address bar.', 'error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleSaveProduct = async (values) => {
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      await updateProduct(editingProduct, values);
      showToast(`Updated "${values.name}"`, 'success');
      setFormOpen(false);
      setEditingProduct(null);
      await refresh();
    } finally {
      setSavingProduct(false);
    }
  };

  const activeCategoryName =
    categoryId === 'all'
      ? null
      : categories.find((c) => c.id === categoryId)?.name || null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        showPrint={products.length > 0}
        onPrint={handlePrint}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="no-print flex-1">
        <section className="relative overflow-hidden border-b border-slate-200/60">
          <div className="absolute inset-0 bg-gradient-to-br from-[#eff6ff] via-white to-[#ecfeff]" />
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
          <div className="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-cyan-200/30 blur-3xl" />
          <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <div className="max-w-2xl animate-float-in">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-100 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Tap any product to edit instantly
                </span>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
                  Your sari-sari store,
                  <span className="block text-[#2563EB]">organized and easy.</span>
                </h1>
                <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-600 leading-relaxed">
                  Browse prices fast, search by name, filter by category, and update any item in one tap. Everything stays saved on this device.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-colors"
                  >
                    <Package className="h-4 w-4" />
                    Browse products
                  </a>
                  <button
                    type="button"
                    onClick={() => { setCategoryId('all'); setSearchQuery(''); setFeaturedOnly(false); }}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:ring-blue-200 hover:text-[#2563EB] transition-all"
                  >
                    Clear filters
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-white shadow-sm backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Products</p>
                  <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">{products.length}</p>
                  <p className="mt-1 text-xs text-slate-500">ready to sell</p>
                </div>
                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-white shadow-sm backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Categories</p>
                  <p className="mt-2 text-3xl font-extrabold text-[#0F172A]">{categories.length}</p>
                  <p className="mt-1 text-xs text-slate-500">easy to browse</p>
                </div>
                <div className="col-span-2 rounded-2xl bg-[#0F172A] p-4 text-white shadow-lg shadow-slate-900/10">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Quick tip</p>
                      <p className="mt-1 text-sm font-medium text-slate-100">Click a product card to open its editor and update price/photo fast.</p>
                    </div>
                    <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                      <Package className="h-5 w-5 text-[#38BDF8]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div id="catalog" className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 scroll-mt-24">
          {error && <ErrorBanner message={error} onRetry={refresh} />}

          <SearchFilterBar
            onFocusSearch={() => document.getElementById('global-product-search')?.focus()}
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            sortBy={sortBy}
            onSortChange={setSortBy}
            featuredOnly={featuredOnly}
            onFeaturedToggle={() => setFeaturedOnly((prev) => !prev)}
            categories={categories}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            resultCount={filteredProducts.length}
          />

          {/* Category Quick Pills */}
          {!loading && categories.length > 0 && (
            <CategoryChips
              categories={categories}
              products={products}
              selectedCategoryId={categoryId}
              onSelectCategory={setCategoryId}
            />
          )}

          <section aria-label="Product catalog" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
                  {activeCategoryName || 'All Products'}
                </h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {filteredProducts.length}
                </span>
                {featuredOnly && (
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
                    Featured
                  </span>
                )}
              </div>

              {filteredProducts.length > 0 && (
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:ring-blue-200 hover:text-[#2563EB] shadow-sm transition-all"
                >
                  <Printer className="h-3.5 w-3.5 text-[#2563EB]" />
                  Print price list
                </button>
              )}
            </div>

            {loading ? (
              <CatalogSkeleton />
            ) : products.length === 0 ? (
              <EmptyState
                title="No products listed yet"
                description="Your catalog is empty. Open the Dashboard to add products and prices — everything is saved on this device and can be backed up."
              />
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                variant="search"
                title="No matching products found"
                description={`We couldn't find any products matching your current filters${
                  searchQuery ? ` for "${searchQuery}"` : ''
                }.`}
                actionLabel="Clear Filters"
                onAction={clearFilters}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenDetail={handleOpenEdit}
                    onShare={handleShare}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Recently Added & Recently Updated */}
          {!loading && !hasActiveFilters && products.length > 0 && (
            <HighlightsSection
              recentlyAdded={recentlyAdded}
              recentlyUpdated={recentlyUpdated}
              onSelectProduct={handleOpenEdit}
            />
          )}
        </div>
      </main>

      <PrintablePriceList
        products={filteredProducts}
        activeCategoryName={activeCategoryName}
      />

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

      <Footer />
    </div>
  );
}
