import { useState } from 'react';
import { Check, Clock, Package, Pencil, Share2, Sparkles, Star } from 'lucide-react';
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
      aria-label={`Edit ${product.name}`}
      className="ios-card ios-press group flex flex-col overflow-hidden rounded-[22px] hover:-translate-y-1.5 hover:shadow-[0_24px_50px_rgba(37,99,235,0.16)] active:scale-[0.985] focus:outline-none focus:ring-4 focus:ring-[#2563EB]/20"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/60 p-3">
        {product.image_url && !imgError ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full rounded-2xl object-contain drop-shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#EFF6FF]/80 to-white/70 text-blue-300/80">
            <Package className="h-10 w-10" />
          </div>
        )}

        {(product.is_featured || recentlyUpdated) && (
          <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
            {product.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB]/95 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur">
                <Star className="h-2.5 w-2.5 fill-white" />
                Featured
              </span>
            )}
            {recentlyUpdated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur">
                <Sparkles className="h-2.5 w-2.5 text-[#38BDF8]" />
                Updated
              </span>
            )}
          </div>
        )}

        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-[#2563EB] shadow-sm ring-1 ring-slate-200/70 opacity-0 translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-y-0">
            <Pencil className="h-3 w-3" />
            Tap to edit
          </span>
          <button
            type="button"
            onClick={handleShareClick}
            title="Copy product link"
            aria-label={`Copy share link for ${product.name}`}
            className={`ios-press inline-flex h-9 w-9 items-center justify-center rounded-full shadow-sm ring-1 ring-slate-200/70 backdrop-blur ${
              copied
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-white/95 text-slate-400 hover:bg-[#EFF6FF] hover:text-[#2563EB]'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-2.5">
        <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-[#2563EB]/80">
          {product.category?.name || 'Uncategorized'}
        </span>

        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-[#2563EB]">
          {product.name}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <div className="text-xl font-extrabold tracking-tight text-[#0F172A]">
              {formatPeso(product.price)}
            </div>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
              <Clock className="h-3 w-3 shrink-0" />
              <span className="truncate">{formatDateTime(lastUpdated)}</span>
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-blue-50 text-[#2563EB] shadow-sm transition-colors group-hover:from-[#2563EB] group-hover:to-[#3B82F6] group-hover:text-white">
            <Pencil className="h-4 w-4" />
          </div>
        </div>
      </div>
    </article>
  );
}
