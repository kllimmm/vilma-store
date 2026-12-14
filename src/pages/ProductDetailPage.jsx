import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Copy,
  Package,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import { fetchProductById } from '../services/productsService';
import {
  formatDateTime,
  formatPeso,
  getProductShareUrl,
  isRecentlyUpdated,
} from '../utils/format';
import { useToast } from '../hooks/useToast';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { LoadingSpinner } from '../components/common/LoadingState';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';

export function ProductDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    fetchProductById(id)
      .then((data) => {
        if (!mounted) return;
        setProduct(data);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || 'Unable to load product details.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const handleCopyLink = async () => {
    if (!product) return;
    const url = getProductShareUrl(product.id);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Shareable product link copied!', 'success');
    } catch {
      showToast('Could not copy link automatically.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Price Catalog
        </Link>

        <div className="mt-6">
          {loading ? (
            <LoadingSpinner label="Loading product details..." />
          ) : error ? (
            <ErrorBanner message={error} />
          ) : !product ? (
            <EmptyState
              title="Product not found"
              description="This product listing may have been removed from this device, or it does not exist."
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[340px] bg-white p-3">
                  {product.image_url && !imgError ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center text-blue-300">
                      <Package className="h-16 w-16" />
                      <span className="mt-2 text-xs font-medium text-blue-400">
                        No image available
                      </span>
                    </div>
                  )}

                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {product.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white shadow">
                        <Star className="h-3.5 w-3.5 fill-white" />
                        Featured Product
                      </span>
                    )}
                    {isRecentlyUpdated(product) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8] px-3 py-1 text-xs font-semibold text-[#0F172A] shadow">
                        <Sparkles className="h-3.5 w-3.5" />
                        Recently Updated
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col p-6 sm:p-8">
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    <Tag className="h-3.5 w-3.5" />
                    {product.category?.name || 'Uncategorized'}
                  </div>

                  <h1 className="mt-3 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                    {product.name}
                  </h1>

                  <div className="mt-5 rounded-xl border border-blue-100 bg-[#EFF6FF]/60 p-4">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Current Reference Price
                    </span>
                    <span className="mt-1 block text-4xl font-extrabold text-[#2563EB]">
                      {formatPeso(product.price)}
                    </span>
                  </div>

                  {product.description && (
                    <p className="mt-5 text-sm text-slate-600 leading-relaxed">
                      {product.description}
                    </p>
                  )}

                  <div className="mt-auto pt-6 space-y-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 border-t border-slate-100 pt-4">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span>
                        Last updated:{' '}
                        <strong className="text-slate-700">
                          {formatDateTime(product.price_updated_at || product.updated_at)}
                        </strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                    >
                      <Copy className="h-4 w-4" />
                      Copy Shareable Product Link
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
