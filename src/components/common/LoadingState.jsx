import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500">
      <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  );
}

export function CatalogSkeleton({ count = 8 }) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm animate-pulse"
        >
          <div className="aspect-[4/3] w-full rounded-xl bg-slate-200" />
          <div className="mt-4 h-4 w-24 rounded-full bg-slate-200" />
          <div className="mt-3 h-5 w-3/4 rounded bg-slate-200" />
          <div className="mt-4 flex items-center justify-between">
            <div className="h-7 w-24 rounded bg-blue-100" />
            <div className="h-8 w-8 rounded-lg bg-slate-100" />
          </div>
          <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
