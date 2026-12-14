import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Copy,
  ExternalLink,
  Package,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import {
  formatDateTime,
  formatPeso,
  getProductShareUrl,
  isRecentlyUpdated,
} from '../../utils/format';

export function ProductModal({ product, onClose, onShare }) {
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  const recentlyUpdated = isRecentlyUpdated(product);
  const shareUrl = getProductShareUrl(product.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[4/3] w-full bg-white p-3">
          {product.image_url && !imgError ? (
            <img
              src={product.image_url}
              alt={product.name}
              onError={() => setImgError(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-blue-300">
              <Package className="h-14 w-14" />
              <span className="mt-2 text-xs font-medium text-blue-400">
                No product photo
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-md hover:bg-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white shadow">
                <Star className="h-3.5 w-3.5 fill-white" />
                Featured Product
              </span>
            )}
            {recentlyUpdated && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8] px-3 py-1 text-xs font-semibold text-[#0F172A] shadow">
                <Sparkles className="h-3.5 w-3.5" />
                Recently Updated
              </span>
            )}
          </div>
        </div>

        <div className="p-6">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
            <Tag className="h-3.5 w-3.5" />
            {product.category?.name || 'Uncategorized'}
          </div>

          <h2
            id="product-modal-title"
            className="mt-3 text-2xl font-bold text-[#0F172A]"
          >
            {product.name}
          </h2>

          <div className="mt-4 flex items-baseline justify-between rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-4 py-3">
            <div>
              <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
                Current Reference Price
              </span>
              <span className="text-3xl font-extrabold text-[#2563EB]">
                {formatPeso(product.price)}
              </span>
            </div>
            <div className="text-right text-xs text-slate-500">
              <div className="inline-flex items-center gap-1 justify-end">
                <Clock className="h-3.5 w-3.5" />
                <span>Last Updated</span>
              </div>
              <p className="mt-0.5 font-medium text-slate-700">
                {formatDateTime(product.price_updated_at || product.updated_at)}
              </p>
            </div>
          </div>

          {product.description && (
            <p className="mt-4 text-sm text-slate-600 leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => onShare?.(product, shareUrl)}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <Copy className="h-4 w-4" />
              Copy Shareable Link
            </button>

            <Link
              to={`/product/${product.id}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              Open Full Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
