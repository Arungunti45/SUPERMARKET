import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";

const NotificationContext = createContext(null);

const TOAST_STYLES = {
  success: {
    container: "bg-white border-emerald-200 text-gray-800 shadow-emerald-500/10",
    accent: "bg-emerald-500",
    icon: CheckCircle2,
    iconColor: "text-emerald-600 bg-emerald-50",
  },
  error: {
    container: "bg-white border-rose-200 text-gray-800 shadow-rose-500/10",
    accent: "bg-rose-500",
    icon: XCircle,
    iconColor: "text-rose-600 bg-rose-50",
  },
  warning: {
    container: "bg-white border-amber-200 text-gray-800 shadow-amber-500/10",
    accent: "bg-amber-500",
    icon: AlertTriangle,
    iconColor: "text-amber-600 bg-amber-50",
  },
  info: {
    container: "bg-white border-blue-200 text-gray-800 shadow-blue-500/10",
    accent: "bg-blue-500",
    icon: Info,
    iconColor: "text-blue-600 bg-blue-50",
  },
};

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const confirmResolverRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "info", duration = 3500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-4), { id, message, type, duration }]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const toast = {
    success: (msg, duration) => addToast(msg, "success", duration),
    error: (msg, duration) => addToast(msg, "error", duration),
    warning: (msg, duration) => addToast(msg, "warning", duration),
    info: (msg, duration) => addToast(msg, "info", duration),
  };

  const closeConfirm = useCallback((result) => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(result);
      confirmResolverRef.current = null;
    }
    setConfirmState(null);
  }, []);

  const confirmDialog = useCallback(
    ({
      title = "Are you sure?",
      message = "This action cannot be undone.",
      confirmText = "Delete",
      cancelText = "Cancel",
      variant = "danger",
    } = {}) => {
      return new Promise((resolve) => {
        if (confirmResolverRef.current) {
          confirmResolverRef.current(false);
        }
        confirmResolverRef.current = resolve;
        setConfirmState({
          title,
          message,
          confirmText,
          cancelText,
          variant,
        });
      });
    },
    []
  );

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeConfirm(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmState, closeConfirm]);

  return (
    <NotificationContext.Provider value={{ toast, confirmDialog, dismissToast }}>
      {children}

      {/* Real-time Toast Stack */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
          const Icon = style.icon;
          return (
            <div
              key={item.id}
              className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-xl backdrop-blur-sm px-4 py-3 flex items-start gap-3 animate-toast-in ${style.container}`}
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${style.iconColor}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium leading-snug flex-1 pt-0.5 break-words">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                className="text-gray-400 hover:text-gray-600 transition p-0.5 rounded-md"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
              <span
                className={`absolute bottom-0 left-0 h-0.5 ${style.accent} animate-toast-progress`}
                style={{ animationDuration: `${item.duration}ms` }}
              />
            </div>
          );
        })}
      </div>

      {/* Centered Real-Time Confirmation Modal */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => closeConfirm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                  confirmState.variant === "danger"
                    ? "bg-rose-100 text-rose-600"
                    : "bg-amber-100 text-amber-600"
                }`}
              >
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900">
                  {confirmState.title}
                </h3>
                <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
                  {confirmState.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 font-medium text-sm hover:bg-gray-50 transition"
              >
                {confirmState.cancelText}
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className={`px-4 py-2 rounded-xl text-white font-semibold text-sm shadow-sm transition ${
                  confirmState.variant === "danger"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {confirmState.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return ctx;
};
