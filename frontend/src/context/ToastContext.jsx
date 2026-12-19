import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const STYLES = {
  success: {
    icon: CheckCircle2,
    classes: 'border-emerald-200 bg-emerald-50/95 text-emerald-950',
    iconClass: 'text-emerald-600',
  },
  error: {
    icon: XCircle,
    classes: 'border-rose-200 bg-rose-50/95 text-rose-950',
    iconClass: 'text-rose-600',
  },
  warning: {
    icon: AlertTriangle,
    classes: 'border-amber-200 bg-amber-50/95 text-amber-950',
    iconClass: 'text-amber-600',
  },
  info: {
    icon: Info,
    classes: 'border-sky-200 bg-sky-50/95 text-sky-950',
    iconClass: 'text-sky-600',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'info', duration = 4200) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        window.setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ notify, removeToast }}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const config = STYLES[toast.type] || STYLES.info;
            const Icon = config.icon;
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-lg backdrop-blur-md ${config.classes}`}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconClass}`} />
                <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Fermer"
                  className="rounded-lg p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast doit être utilisé dans un ToastProvider.');
  }
  return ctx;
}
