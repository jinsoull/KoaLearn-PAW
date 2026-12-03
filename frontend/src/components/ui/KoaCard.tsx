import React from "react";

type KoaCardVariant = "default" | "panel" | "wood" | "green";

interface KoaCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: KoaCardVariant;
  padded?: boolean;
  watermark?: boolean;
}

const variantClasses: Record<KoaCardVariant, string> = {
  default:
    "border border-koa-border bg-koa-card text-koa-text shadow-[0_4px_14px_rgba(44,35,29,0.04)]",
  panel: "border border-koa-border/80 bg-koa-panel text-koa-text",
  wood: "bg-koa-wood text-white shadow-[0_6px_18px_rgba(90,62,46,0.18)]",
  green:
    "bg-gradient-to-br from-koa-green to-koa-green-dark text-white shadow-[0_8px_22px_rgba(46,133,85,0.22)]",
};

export function KoalaWatermark({ className = "" }: { className?: string }) {
  return (
    <svg
      width="110"
      height="96"
      viewBox="0 0 110 96"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle cx="24" cy="40" r="18" fill="currentColor" opacity="0.07" />
      <circle cx="86" cy="40" r="18" fill="currentColor" opacity="0.07" />
      <circle cx="24" cy="40" r="10" fill="currentColor" opacity="0.05" />
      <circle cx="86" cy="40" r="10" fill="currentColor" opacity="0.05" />
      <ellipse cx="55" cy="54" rx="34" ry="30" fill="currentColor" opacity="0.08" />
      <circle cx="43" cy="48" r="3.5" fill="currentColor" opacity="0.12" />
      <circle cx="67" cy="48" r="3.5" fill="currentColor" opacity="0.12" />
      <ellipse cx="55" cy="57" rx="7" ry="9" fill="currentColor" opacity="0.13" />
    </svg>
  );
}

export function KoaCard({
  variant = "default",
  padded = true,
  watermark = false,
  className = "",
  children,
  ...props
}: KoaCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[20px] ${
        padded ? "p-5 sm:p-6" : ""
      } ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
      {watermark && (
        <KoalaWatermark className="absolute -bottom-3 -right-2 text-koa-wood" />
      )}
    </div>
  );
}
