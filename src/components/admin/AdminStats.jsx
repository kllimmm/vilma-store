import { Package, Tags, PlusCircle, RefreshCw } from 'lucide-react';
import { isRecentlyUpdated, isWithinDays } from '../../utils/format';

export function AdminStats({ products, categories }) {
  const totalProducts = products.length;
  const totalCategories = categories.length;
  const recentlyAddedCount = products.filter((p) =>
    isWithinDays(p.created_at, 7)
  ).length;
  const recentlyUpdatedCount = products.filter((p) =>
    isRecentlyUpdated(p, 7)
  ).length;

  const cards = [
    {
      label: 'Total Products',
      value: totalProducts,
      sub: 'Active catalog items',
      icon: Package,
      iconBg: 'bg-[#EFF6FF] text-[#2563EB]',
    },
    {
      label: 'Total Categories',
      value: totalCategories,
      sub: 'Organized aisles',
      icon: Tags,
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Recently Added',
      value: recentlyAddedCount,
      sub: 'Added in last 7 days',
      icon: PlusCircle,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Recently Updated',
      value: recentlyUpdatedCount,
      sub: 'Updated in last 7 days',
      icon: RefreshCw,
      iconBg: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                {card.label}
              </span>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A]">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
