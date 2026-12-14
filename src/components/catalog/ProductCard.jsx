import { useState } from 'react';
import { Check, Clock, Package, Share2, Sparkles, Star } from 'lucide-react';
import {
  formatDateTime,
  formatPeso,
  getProductShareUrl,
  isRecentlyUpdated,
} from '../../utils/format';

export function ProductCard({ product, onOpenDetail, onShare }) {
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);
  const recentlyUpdated = isRecentlyUpdated(product);
  const lastUpdated = product.price_updated_at || product.updated_at;

  const handleShareClick = (e) => {
    e.stopPropagation();
    onShare?.(product, getProductShareUrl(product.id));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article
      onClick={() => onOpenDetail?.(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail?.(product);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${product.name}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_10px_24px_rgba(37,99,235,0.10)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
    >
      {/* Full image — object-contain so nothing is ever cropped */}
      <div className="relative aspect-square w-full overflow-hidden bg-white p-2">
        {product.image_url && !imgError ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full rounded-lg object-contain"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-[#EFF6FF]/70 text-blue-300/80">
            <Package className="h-10 w-10" />
          </div>
        )}

        {/* Short badges, Shopee-style */}
        {(product.is_featured || recentlyUpdated) && (
          <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
            {product.is_featured && (
              <span className="inline-flex items-center gap-0.5 rounded-md bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                <Star className="h-2.5 w-2.5 fill-white" />
                Featured
              </span>
            )}
            {recentlyUpdated && (
              <span className="inline-flex items-center gap-0.5 rounded-md bg-[#38BDF8] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F172A] shadow-xs">
                <Sparkles className="h-2.5 w-2.5" />
                Updated
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleShareClick}
          title="Copy product link"
          aria-label={`Copy share link for ${product.name}`}
          className={`absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full shadow-xs ring-1 ring-slate-200/70 transition-colors ${
            copied
              ? 'bg-emerald-50 text-emerald-600'
              : 'bg-white/95 text-slate-400 hover:bg-[#EFF6FF] hover:text-[#2563EB]'
          }`}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
        <span className="truncate text-[11px] font-medium text-[#2563EB]">
          {product.category?.name || 'Uncategorized'}
        </span>

        <h3 className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug text-[#0F172A] transition-colors group-hover:text-[#2563EB]">
          {product.name}
        </h3>

        <div className="mt-auto pt-2">
          <div className="text-lg font-bold tracking-tight text-[#2563EB] sm:text-xl">
            {formatPeso(product.price)}
          </div>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="h-3 w-3 shrink-0" />
            <span className="truncate">Updated {formatDateTime(lastUpdated)}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
