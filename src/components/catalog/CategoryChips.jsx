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
      className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1 sm:flex-wrap sm:overflow-visible"
    >
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className={`ios-press shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-sm ring-1 ring-white/70 active:scale-95 ${
          selectedCategoryId === 'all'
            ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md shadow-blue-500/20'
            : 'ios-control text-slate-600 hover:text-[#2563EB]'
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
            className={`ios-press shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-sm ring-1 ring-white/70 active:scale-95 ${
              isActive
                ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md shadow-blue-500/20'
                : 'ios-control text-slate-600 hover:text-[#2563EB]'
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
