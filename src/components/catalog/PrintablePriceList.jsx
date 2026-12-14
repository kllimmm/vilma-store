import { formatDate, formatPeso } from '../../utils/format';

export function PrintablePriceList({ products, activeCategoryName }) {
  const printedOn = new Date().toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <section className="print-only p-6 text-black">
      <div className="border-b-2 border-slate-800 pb-4 mb-5 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vilma Store — Official Price Reference</h1>
          <p className="text-sm text-slate-700 mt-1">
            Sari-Sari Store Product &amp; Price Guide
            {activeCategoryName ? ` • Category: ${activeCategoryName}` : ''}
          </p>
        </div>
        <div className="text-right text-xs text-slate-600">
          <p>Printed: {printedOn}</p>
          <p>Total Listed Items: {products.length}</p>
        </div>
      </div>

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-slate-400 text-left">
            <th className="py-2 pr-3 font-semibold">#</th>
            <th className="py-2 pr-3 font-semibold">Product Name</th>
            <th className="py-2 pr-3 font-semibold">Category</th>
            <th className="py-2 pr-3 text-right font-semibold">Price (PHP)</th>
            <th className="py-2 text-right font-semibold">Last Updated</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, index) => (
            <tr
              key={product.id}
              className="print-table-row border-b border-slate-200"
            >
              <td className="py-2 pr-3 text-slate-500">{index + 1}</td>
              <td className="py-2 pr-3 font-medium">
                {product.name}
                {product.is_featured ? ' ★' : ''}
              </td>
              <td className="py-2 pr-3 text-slate-700">
                {product.category?.name || 'Uncategorized'}
              </td>
              <td className="py-2 pr-3 text-right font-bold">
                {formatPeso(product.price)}
              </td>
              <td className="py-2 text-right text-slate-600">
                {formatDate(product.price_updated_at || product.updated_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-6 text-xs text-slate-500">
        Note: Reference prices are subject to updates by Vilma Store administrators.
      </p>
    </section>
  );
}
