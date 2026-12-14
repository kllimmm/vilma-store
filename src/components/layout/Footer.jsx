import { Store } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="no-print glass mt-16 border-t border-white/80 shadow-[0_-8px_30px_rgba(15,23,42,0.04)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
            <Store className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">Vilma Store</p>
            <p className="text-xs text-slate-500">
              Shared Sari-Sari Store Product & Price Reference (Catalog View Only)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-[#2563EB] transition-colors">
            Price Catalog
          </Link>
          <Link to="/admin" className="hover:text-[#2563EB] transition-colors">
            Dashboard
          </Link>
          <span>Prices in Philippine Peso (₱)</span>
        </div>
      </div>
    </footer>
  );
}
