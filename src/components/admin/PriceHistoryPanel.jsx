import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  History,
  RefreshCw,
  Search,
} from 'lucide-react';
import { formatDateTime, formatPeso } from '../../utils/format';
import { EmptyState } from '../common/EmptyState';

export function PriceHistoryPanel({ history, loading, onRefresh }) {
  const [search, setSearch] = useState('');

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return history || [];
    return (history || []).filter((entry) =>
      (entry.product_name || '').toLowerCase().includes(q)
    );
  }, [history, search]);

  if (!loading && (!history || history.length === 0)) {
    return (
      <EmptyState
        title="No price changes recorded yet"
        description="Whenever you update a product's price, the previous price and new price will automatically appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">
              Price Change Log
            </h3>
            <p className="text-xs text-slate-500">
              Automatic history of previous and updated product prices.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product history..."
              aria-label="Search price history"
              className="h-9 w-full sm:w-56 rounded-xl border border-slate-200 bg-[#F8FAFC] pl-9 pr-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {filteredHistory.length === 0 ? (
        <EmptyState
          variant="search"
          title="No matching price history"
          description={`No price updates found matching "${search}".`}
          actionLabel="Clear Search"
          onAction={() => setSearch('')}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Previous Price</th>
                  <th className="px-5 py-3.5">New Price</th>
                  <th className="px-5 py-3.5">Change</th>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((entry) => {
                  const prev = Number(entry.previous_price);
                  const next = Number(entry.new_price);
                  const diff = next - prev;
                  const increased = diff > 0;

                  return (
                    <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3.5 font-semibold text-[#0F172A]">
                        {entry.product_name}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 line-through">
                        {formatPeso(prev)}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#2563EB]">
                        {formatPeso(next)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            increased
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {increased ? (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDownRight className="h-3.5 w-3.5" />
                          )}
                          {increased ? '+' : '-'}
                          {formatPeso(Math.abs(diff))}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDateTime(entry.changed_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
