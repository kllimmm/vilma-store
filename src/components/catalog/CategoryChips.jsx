export function CategoryChips({
  categories,
  products,
  selectedCategoryId,
  onSelectCategory,
}) {
  if (!categories || categories.length === 0) return null;

  const counts = products.reduce((acc, p) => {
    acc[p.category_id] = (acc[p.category_id] || 0) + 1;
    return acc;
  }, {});

  return (
    <div
      aria-label="Browse by category"
      className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
    >
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
          selectedCategoryId === 'all'
            ? 'bg-[#2563EB] text-white shadow-xs'
            : 'bg-white text-slate-600 border border-slate-200/80 hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#2563EB]'
        }`}
      >
        <span>All Items</span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
            selectedCategoryId === 'all'
              ? 'bg-white/20 text-white'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          {products.length}
        </span>
      </button>

      {categories.map((cat) => {
        const isActive = selectedCategoryId === cat.id;
        const count = counts[cat.id] || 0;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(isActive ? 'all' : cat.id)}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200/80 hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#2563EB]'
            }`}
          >
            <span>{cat.name}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
