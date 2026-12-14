import { useMemo, useState } from 'react';
import { Edit3, Package, Search, Sparkles, Star, Trash2, Clock } from 'lucide-react';
import { formatDateTime, formatPeso, isRecentlyUpdated } from '../../utils/format';
import { EmptyState } from '../common/EmptyState';

export function ProductsTable({
  products,
  categories,
  onEdit,
  onDelete,
  onAddNew,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category_id !== categoryFilter) {
        return false;
      }
      if (q) {
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.category?.name || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  return (
    <div className="space-y-4">
      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter your products by name..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter table by category"
          className="h-11 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none sm:w-56"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          variant={products.length === 0 ? 'empty' : 'search'}
          title={
            products.length === 0
              ? 'No products listed yet'
              : 'No matching products'
          }
          description={
            products.length === 0
              ? 'Add your first sari-sari store product so visitors can browse current prices.'
              : 'Try adjusting your search or category filter.'
          }
          actionLabel={products.length === 0 ? 'Add First Product' : 'Reset Filters'}
          onAction={() => {
            if (products.length === 0) {
              onAddNew();
            } else {
              setSearch('');
              setCategoryFilter('all');
            }
          }}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price (PHP)</th>
                  <th className="px-5 py-3.5">Last Updated</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((product) => {
                  const recent = isRecentlyUpdated(product);
                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-[#F8FAFC]/80 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 flex items-center justify-center">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <Package className="h-5 w-5 text-blue-300" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0F172A] truncate max-w-xs">
                              {product.name}
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {product.is_featured && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                                  <Star className="h-3 w-3 fill-[#2563EB]" />
                                  Featured
                                </span>
                              )}
                              {recent && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                                  <Sparkles className="h-3 w-3" />
                                  Updated
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#2563EB]">
                          {product.category?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#0F172A]">
                        {formatPeso(product.price)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDateTime(product.price_updated_at || product.updated_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(product)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((product) => (
              <div
                key={product.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 flex items-center justify-center">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package className="h-6 w-6 text-blue-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#2563EB]">
                      {product.category?.name || 'Uncategorized'}
                    </span>
                    <h3 className="mt-1 font-semibold text-[#0F172A]">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-lg font-extrabold text-[#2563EB]">
                      {formatPeso(product.price)}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(product.price_updated_at || product.updated_at)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onEdit(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
                  >
                    <Edit3 className="h-4 w-4 text-[#2563EB]" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/50 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
