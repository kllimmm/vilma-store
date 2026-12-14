import { useEffect, useRef } from 'react';
import { Search, SlidersHorizontal, Star, X, RotateCcw } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/catalogFilter';

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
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
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="sticky top-[73px] z-20 space-y-2.5">
      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-2.5 sm:p-3 shadow-[0_8px_24px_rgba(15,23,42,0.06)] backdrop-blur-xl">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search sardines, coffee, shampoo..."
              aria-label="Search products"
              className="h-11 w-full rounded-xl bg-slate-50 pl-10 pr-10 text-sm text-[#0F172A] placeholder:text-slate-400 ring-1 ring-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none hidden lg:inline-flex absolute right-3 top-1/2 -translate-y-1/2 items-center rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                /
              </kbd>
            )}
          </div>

          <div className="md:col-span-3">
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

          <div className="relative md:col-span-2">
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

          <div className="md:col-span-2">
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
