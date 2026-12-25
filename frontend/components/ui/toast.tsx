"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextType {
  toasts: ToastMessage[];
  toast: (options: Omit<ToastMessage, "id">) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ type, title, message, duration = 4000 }: Omit<ToastMessage, "id">) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastMessage = { id, type, title, message, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          dismiss(id);
        }, duration);
      }
    },
    [dismiss]
  );

  const success = useCallback(
    (message: string, title: string = "Success") => toast({ type: "success", title, message }),
    [toast]
  );
  const error = useCallback(
    (message: string, title: string = "Alert") => toast({ type: "error", title, message }),
    [toast]
  );
  const warning = useCallback(
    (message: string, title: string = "Caution") => toast({ type: "warning", title, message }),
    [toast]
  );
  const info = useCallback(
    (message: string, title: string = "Notice") => toast({ type: "info", title, message }),
    [toast]
  );

  return (
    <ToastContext.Provider value={{ toasts, toast, success, error, warning, info, dismiss }}>
      {children}
      {/* Toast Render Viewport */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-xl border backdrop-blur-md transition-all duration-200 animate-scale-in ${
              t.type === "success"
                ? "bg-[#151F30]/95 dark:bg-[#151F30]/95 bg-white/95 border-emerald-500/40 text-slate-100 dark:text-slate-100 text-slate-900"
                : t.type === "error"
                ? "bg-[#151F30]/95 dark:bg-[#151F30]/95 bg-white/95 border-red-500/40 text-slate-100 dark:text-slate-100 text-slate-900"
                : t.type === "warning"
                ? "bg-[#151F30]/95 dark:bg-[#151F30]/95 bg-white/95 border-amber-500/40 text-slate-100 dark:text-slate-100 text-slate-900"
                : "bg-[#151F30]/95 dark:bg-[#151F30]/95 bg-white/95 border-cyan-500/40 text-slate-100 dark:text-slate-100 text-slate-900"
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {t.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {t.type === "error" && <AlertCircle className="w-5 h-5 text-red-400" />}
              {t.type === "warning" && <AlertTriangle className="w-5 h-5 text-amber-400" />}
              {t.type === "info" && <Info className="w-5 h-5 text-cyan-400" />}
            </div>

            <div className="flex-1 min-w-0">
              {t.title && <div className="text-xs font-bold leading-tight mb-0.5">{t.title}</div>}
              <div className="text-xs opacity-90 leading-relaxed break-words">{t.message}</div>
            </div>

            <button
              onClick={() => dismiss(t.id)}
              className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
              aria-label="Dismiss toast"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

