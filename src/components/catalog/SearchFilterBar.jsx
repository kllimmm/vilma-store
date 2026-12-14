import { useEffect } from 'react';
import { SlidersHorizontal, Star, RotateCcw } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/catalogFilter';

export function SearchFilterBar({
  onFocusSearch,
  categoryId,
  onCategoryChange,
  sortBy,
  onSortChange,
  featuredOnly,
  onFeaturedToggle,
  categories,
  hasActiveFilters,
  onClearFilters,
  resultCount,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        onFocusSearch?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onFocusSearch]);

  return (
    <div className="space-y-2.5">
      <div className="rounded-2xl border border-slate-200/80 bg-white/92 p-2.5 sm:p-3 shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="md:col-span-5">
            <select
              value={categoryId}
              onChange={(e) => onCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="h-11 w-full rounded-xl bg-slate-50 px-3.5 text-sm font-medium text-[#0F172A] ring-1 ring-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 transition-all"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative md:col-span-4">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort products"
              className="h-11 w-full rounded-xl bg-slate-50 pl-9 pr-3 text-sm font-medium text-[#0F172A] ring-1 ring-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 transition-all"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={onFeaturedToggle}
              aria-pressed={featuredOnly}
              className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-all ${
                featuredOnly
                  ? 'bg-[#2563EB] text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-50 text-slate-600 hover:bg-[#EFF6FF] hover:text-[#2563EB]'
              }`}
            >
              <Star className={`h-4 w-4 ${featuredOnly ? 'fill-white text-white' : ''}`} />
              <span>Featured</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-2.5 py-1 ring-1 ring-slate-200/70">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Showing <strong className="font-semibold text-[#0F172A]">{resultCount}</strong>{' '}
          {resultCount === 1 ? 'product' : 'products'}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-100 hover:bg-[#EFF6FF] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
