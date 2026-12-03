"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface KoaInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function KoaInput({
  label,
  error,
  helperText,
  type = "text",
  id,
  className = "",
  ...props
}: KoaInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex w-full flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-sm font-bold text-koa-text"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          className={[
            "w-full rounded-xl px-3.5 py-2.5 text-[15px] text-koa-text placeholder:text-koa-muted/80 outline-none transition-all",
            isPassword ? "pr-11" : "",
            error
              ? "bg-koa-error-bg border-[1.5px] border-koa-error-text focus:ring-2 focus:ring-koa-error-text/20"
              : "bg-white border border-koa-border focus:border-koa-green-focus focus:ring-2 focus:ring-koa-green-focus/20",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-koa-muted hover:text-koa-text transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error ? (
        <p className="text-xs font-bold text-koa-error-text">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-koa-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
