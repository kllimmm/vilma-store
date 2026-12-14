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
    <div className="space-y-3">
      <div className="ios-card rounded-[22px] p-2.5 sm:p-3">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="md:col-span-5">
            <select
              value={categoryId}
              onChange={(e) => onCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="ios-control h-11 w-full rounded-2xl border border-transparent px-3.5 text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-4 focus:ring-blue-100"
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
              className="ios-control h-11 w-full rounded-2xl border border-transparent pl-10 pr-3 text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-4 focus:ring-blue-100"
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
              className={`ios-press flex h-11 w-full items-center justify-center gap-2 rounded-2xl px-3 text-sm font-semibold active:scale-[0.97] ${
                featuredOnly
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md shadow-blue-500/20'
                  : 'ios-control text-slate-600 hover:text-[#2563EB]'
              }`}
            >
              <Star className={`h-4 w-4 ${featuredOnly ? 'fill-white text-white' : ''}`} />
              <span>Featured</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
        <span className="ios-card inline-flex items-center gap-2 rounded-full px-3 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Showing <strong className="font-semibold text-[#0F172A]">{resultCount}</strong>{' '}
          {resultCount === 1 ? 'product' : 'products'}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="ios-press inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-100 hover:bg-[#EFF6FF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
