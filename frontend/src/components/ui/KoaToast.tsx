"use client";

import React, { createContext, useCallback, useContext, useState } from "react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

type ShowToast = (message: string, type?: ToastType) => void;

const ToastContext = createContext<ShowToast | null>(null);

const STYLES: Record<ToastType, string> = {
  success: "border-koa-green bg-koa-chip text-koa-green-dark",
  error: "border-koa-error-text bg-koa-error-bg text-koa-error-text",
  info: "border-koa-border bg-koa-card text-koa-text",
};

let nextId = 0;

export function KoaToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback<ShowToast>((message, type = "success") => {
    const id = ++nextId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`max-w-sm rounded-2xl border px-4 py-3 text-sm font-bold shadow-lg ${STYLES[t.type]}`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Pemakaian: const toast = useKoaToast(); toast("Tersimpan!"); toast("Gagal", "error"); */
export function useKoaToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useKoaToast harus dipakai di dalam KoaToastProvider");
  return show;
}
