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
  Sparkles,
} from 'lucide-react';
import { useInstallPrompt } from '../../hooks/useInstallPrompt';

export function Navbar({ onPrint, showPrint = false }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { canInstall, promptInstall } = useInstallPrompt();

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/60 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white shadow-lg shadow-blue-500/20 transition-transform group-hover:scale-105">
            <Store className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#2563EB] shadow-sm ring-2 ring-white">
              <Sparkles className="h-2.5 w-2.5" />
            </span>
          </div>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-[#0F172A]">
              Vilma Store
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500 -mt-0.5">
              Sari-Sari Price Guide
            </span>
          </div>
        </Link>

        <nav className="hidden sm:flex items-center gap-2">
          <Link
            to="/"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
              location.pathname === '/'
                ? 'bg-[#2563EB] text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-white hover:text-[#2563EB] hover:shadow-sm'
            }`}
          >
            <Home className="h-4 w-4" />
            Catalog
          </Link>

          {showPrint && onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white hover:text-[#2563EB] hover:shadow-sm transition-all"
            >
              <Printer className="h-4 w-4" />
              Print
            </button>
          )}

          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white hover:text-[#2563EB] hover:shadow-sm transition-all"
            >
              <Download className="h-4 w-4" />
              Install
            </button>
          )}

          <Link
            to="/admin"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
              isAdminRoute
                ? 'bg-[#0F172A] text-white shadow-md shadow-slate-900/10'
                : 'bg-white text-[#0F172A] ring-1 ring-slate-200 hover:ring-blue-200 hover:text-[#2563EB] hover:shadow-sm'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 ring-1 ring-slate-200 text-slate-700 hover:bg-white shadow-sm"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="sm:hidden border-t border-slate-100/80 bg-white/95 backdrop-blur-xl px-4 py-3 space-y-1.5">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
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
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-[#2563EB]" />
              Install App
            </button>
          )}

          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </div>
      )}
    </header>
  );
}
