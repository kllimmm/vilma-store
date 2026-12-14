import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const STYLES = {
  success: 'bg-white/95 border-blue-200/80 text-[#0F172A]',
  error: 'bg-white/95 border-red-200/90 text-red-900',
  info: 'bg-white/95 border-sky-200/80 text-[#0F172A]',
};

const ICONS = {
  success: <CheckCircle2 className="h-5 w-5 text-[#2563EB] shrink-0" />,
  error: <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />,
  info: <Info className="h-5 w-5 text-[#38BDF8] shrink-0" />,
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-pop-in flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-xl transition-all ${
            STYLES[toast.type] || STYLES.info
          }`}
        >
          {ICONS[toast.type] || ICONS.info}
          <p className="text-sm font-semibold flex-1">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="ios-press rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
