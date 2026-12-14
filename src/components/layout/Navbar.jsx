import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Store,
  Printer,
  Menu,
  X,
  LayoutDashboard,
  Home,
  Download,
} from 'lucide-react';
import { useInstallPrompt } from '../../hooks/useInstallPrompt';

export function Navbar({ onPrint, showPrint = false }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { canInstall, promptInstall } = useInstallPrompt();

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-xs group-hover:bg-blue-700 transition-colors">
            <Store className="h-4.5 w-4.5" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tracking-tight text-[#0F172A]">
              Vilma Store
            </span>
            <span className="hidden sm:inline text-xs font-medium text-slate-400">
              Price Guide
            </span>
          </div>
        </Link>

        {/* Desktop actions */}
        <nav className="hidden sm:flex items-center gap-1.5">
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/'
                ? 'bg-[#EFF6FF] text-[#2563EB]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
            }`}
          >
            <Home className="h-4 w-4" />
            Catalog
          </Link>

          {showPrint && onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
            >
              <Printer className="h-4 w-4 text-[#2563EB]" />
              Print Price List
            </button>
          )}

          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
            >
              <Download className="h-4 w-4 text-[#2563EB]" />
              Install App
            </button>
          )}

          <Link
            to="/admin"
            className={`ml-1 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
              isAdminRoute
                ? 'bg-[#2563EB] text-white hover:bg-blue-700'
                : 'border border-slate-200 bg-white text-[#0F172A] hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#2563EB]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1.5">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#EFF6FF]"
          >
            <Home className="h-4 w-4 text-[#2563EB]" />
            Price Catalog
          </Link>

          {showPrint && onPrint && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPrint();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-[#2563EB]" />
              Print Price List
            </button>
          )}

          {canInstall && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                promptInstall();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-[#2563EB]" />
              Install App
            </button>
          )}

          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </div>
      )}
    </header>
  );
}
