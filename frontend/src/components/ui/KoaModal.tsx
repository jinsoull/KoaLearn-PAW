"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface KoaModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function KoaModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = "max-w-lg",
}: KoaModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-koa-text/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="koa-modal-title"
      onClick={onClose}
    >
      <div
        className={`max-h-[calc(100dvh-2rem)] w-full overflow-y-auto ${maxWidthClass} rounded-[22px] border border-koa-border bg-koa-card p-5 sm:p-6 shadow-[0_20px_50px_rgba(44,35,29,0.18)]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="koa-modal-title"
              className="font-display text-xl font-semibold text-koa-text"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-sm text-koa-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-koa-muted transition-colors hover:bg-koa-panel hover:text-koa-text cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
