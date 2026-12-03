import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

const ToastContext = createContext(null);

const VARIANT_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-[#0B0F17]',
    bar: 'bg-emerald-500',
    icon: CheckCircle2,
    iconClass: 'text-emerald-600',
  },
  warning: {
    container: 'border-amber-200 bg-white text-[#0B0F17]',
    bar: 'bg-amber-500',
    icon: AlertTriangle,
    iconClass: 'text-amber-600',
  },
  error: {
    container: 'border-rose-200 bg-white text-[#0B0F17]',
    bar: 'bg-rose-600',
    icon: XCircle,
    iconClass: 'text-rose-600',
  },
  info: {
    container: 'border-blue-200 bg-white text-[#0B0F17]',
    bar: 'bg-[#FF4D1C]',
    icon: Info,
    iconClass: 'text-[#FF4D1C]',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description = '', variant = 'success', duration = 4200 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-label="Workspace notifications"
        className="pointer-events-none fixed top-20 right-4 z-[70] flex w-full max-w-sm flex-col gap-2.5"
      >
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.info;
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`animate-toast-in pointer-events-auto relative overflow-hidden rounded-xl border p-3.5 shadow-lg ${style.container}`}
            >
              <div className={`absolute top-0 bottom-0 left-0 w-1 ${style.bar}`} />
              <div className="flex items-start gap-2.5 pl-1.5">
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#0B0F17]">{toast.title}</p>
                  {toast.description && (
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {}, dismissToast: () => {} };
  }
  return ctx;
}
