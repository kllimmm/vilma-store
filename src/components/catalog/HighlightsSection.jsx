import { PlusCircle, RefreshCw, ChevronRight } from 'lucide-react';
import { formatDate, formatPeso } from '../../utils/format';

function HighlightStrip({ title, icon: Icon, badgeColor, items, onSelectProduct, dateKey }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-[0_1px_4px_rgba(15,23,42,0.03)]">
      <div className="flex items-center gap-2">
        <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${badgeColor}`}>
          <Icon className="h-4 w-4" />
        </div>
        <h2 className="text-sm font-bold text-[#0F172A]">{title}</h2>
      </div>

      <div className="mt-3 divide-y divide-slate-100">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectProduct(item)}
            className="group flex w-full items-center justify-between gap-3 py-2.5 text-left rounded-xl px-2 -mx-2 hover:bg-[#F8FAFC] transition-colors"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                {item.name}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {item.category?.name || 'Uncategorized'} • {formatDate(item[dateKey] || item.updated_at)}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-sm font-bold text-[#2563EB]">
                {formatPeso(item.price)}
              </span>
              <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-[#2563EB] transition-colors" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function HighlightsSection({ recentlyAdded, recentlyUpdated, onSelectProduct }) {
  if (
    (!recentlyAdded || recentlyAdded.length === 0) &&
    (!recentlyUpdated || recentlyUpdated.length === 0)
  ) {
    return null;
  }

  return (
    <section
      aria-label="Catalog highlights"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      <HighlightStrip
        title="Recently Added Products"
        icon={PlusCircle}
        badgeColor="bg-[#EFF6FF] text-[#2563EB]"
        items={recentlyAdded}
        onSelectProduct={onSelectProduct}
        dateKey="created_at"
      />
      <HighlightStrip
        title="Recently Updated Prices"
        icon={RefreshCw}
        badgeColor="bg-sky-50 text-[#38BDF8]"
        items={recentlyUpdated}
        onSelectProduct={onSelectProduct}
        dateKey="price_updated_at"
      />
    </section>
  );
}
