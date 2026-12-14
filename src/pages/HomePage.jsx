import { useMemo, useState } from 'react';
import { Package, Printer } from 'lucide-react';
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar showPrint={products.length > 0} onPrint={handlePrint} />

      <main className="no-print flex-1">
        {/* Clean, minimal Hero */}
        <section className="bg-white border-b border-slate-200/70">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                  Your Everyday Store Price Guide.
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-slate-500 leading-relaxed">
                  Browse current sari-sari store products and Philippine Peso (₱) prices
                  for quick comparison—open to everyone, no sign-in required.
                </p>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-end">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 text-sm font-semibold text-[#2563EB]">
                  <Package className="h-4 w-4" />
                  <span>{products.length} Listed {products.length === 1 ? 'Product' : 'Products'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Workspace */}
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
          {error && <ErrorBanner message={error} onRetry={refresh} />}

          {/* Search & Filters */}
          <SearchFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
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

          {/* Product Browsing Section */}
          <section aria-label="Product catalog" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-[#0F172A] sm:text-xl">
                  {activeCategoryName || 'All Products'}
                </h2>
                {featuredOnly && (
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                    Featured
                  </span>
                )}
              </div>

              {filteredProducts.length > 0 && (
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors"
                >
                  <Printer className="h-3.5 w-3.5 text-[#2563EB]" />
                  Print List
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
