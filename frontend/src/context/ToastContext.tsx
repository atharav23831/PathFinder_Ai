import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
  duration?: number; // ms, default 4000, 0 = no auto-dismiss
  action?: ToastAction;
}

export interface ToastOptions {
  message?: string;
  type?: ToastType;
  duration?: number;
  action?: ToastAction;
}

interface ToastContextType {
  showToast: (title: string, options?: ToastOptions) => string;
  hideToast: (id: string) => void;
  success: (title: string, message?: string, action?: ToastAction) => string;
  warning: (title: string, message?: string, action?: ToastAction) => string;
  error: (title: string, message?: string, action?: ToastAction) => string;
  info: (title: string, message?: string, action?: ToastAction) => string;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const hideToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, options?: ToastOptions): string => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newToast: ToastItem = {
        id,
        title,
        message: options?.message,
        type: options?.type || 'info',
        duration: options?.duration !== undefined ? options.duration : 4000,
        action: options?.action,
      };

      setToasts((prev) => [...prev, newToast]);
      return id;
    },
    []
  );

  const success = useCallback(
    (title: string, message?: string, action?: ToastAction) =>
      showToast(title, { message, type: 'success', action }),
    [showToast]
  );

  const warning = useCallback(
    (title: string, message?: string, action?: ToastAction) =>
      showToast(title, { message, type: 'warning', action }),
    [showToast]
  );

  const error = useCallback(
    (title: string, message?: string, action?: ToastAction) =>
      showToast(title, { message, type: 'error', action }),
    [showToast]
  );

  const info = useCallback(
    (title: string, message?: string, action?: ToastAction) =>
      showToast(title, { message, type: 'info', action }),
    [showToast]
  );

  // Keyboard shortcut: Escape dismisses the most recent toast
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && toasts.length > 0) {
        hideToast(toasts[toasts.length - 1].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toasts, hideToast]);

  return (
    <ToastContext.Provider value={{ showToast, hideToast, success, warning, error, info }}>
      {children}
      {/* Toast Viewport Container */}
      <div
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
        aria-live="polite"
        role="region"
        aria-label="Notifications"
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={() => hideToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastCard: React.FC<{ toast: ToastItem; onDismiss: () => void }> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (!toast.duration || toast.duration <= 0) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, toast.duration);
    return () => clearTimeout(timer);
  }, [toast.duration, onDismiss]);

  const configMap: Record<
    ToastType,
    { icon: React.ReactNode; iconBg: string; border: string }
  > = {
    success: {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
      iconBg: 'bg-emerald-50 border-emerald-200/80',
      border: 'border-emerald-200/80',
    },
    warning: {
      icon: <AlertTriangle className="w-4 h-4 text-amber-600" />,
      iconBg: 'bg-amber-50 border-amber-200/80',
      border: 'border-amber-200/80',
    },
    error: {
      icon: <AlertCircle className="w-4 h-4 text-rose-600" />,
      iconBg: 'bg-rose-50 border-rose-200/80',
      border: 'border-rose-200/80',
    },
    info: {
      icon: <Info className="w-4 h-4 text-brand-600" />,
      iconBg: 'bg-brand-50 border-brand-200/80',
      border: 'border-brand-200/80',
    },
  };

  const current = configMap[toast.type];

  return (
    <div
      role="alert"
      className={`pointer-events-auto bg-white rounded-xl border ${current.border} shadow-lg shadow-slate-900/5 p-3.5 flex items-start gap-3 transition-all transform animate-in slide-in-from-bottom-2 duration-200`}
    >
      <div className={`p-1.5 rounded-lg border shrink-0 ${current.iconBg}`}>
        {current.icon}
      </div>

      <div className="flex-1 min-w-0 pr-1">
        <h4 className="text-xs font-semibold text-textPrimary leading-tight break-words">
          {toast.title}
        </h4>
        {toast.message && (
          <p className="text-2xs text-textSecondary mt-0.5 leading-relaxed break-words">
            {toast.message}
          </p>
        )}
        {toast.action && (
          <button
            onClick={() => {
              toast.action?.onClick();
              onDismiss();
            }}
            className="mt-2 text-2xs font-bold text-brand-600 hover:text-brand-700 underline underline-offset-2 cursor-pointer transition-colors"
          >
            {toast.action.label}
          </button>
        )}
      </div>

      <button
        onClick={onDismiss}
        className="text-slate-400 hover:text-textPrimary p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        aria-label="Dismiss toast"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
