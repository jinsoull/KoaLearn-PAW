import React from "react";

type KoaBadgeVariant = "green" | "honey" | "wood" | "danger" | "muted";

interface KoaBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: KoaBadgeVariant;
}

const badgeClasses: Record<KoaBadgeVariant, string> = {
  green: "bg-koa-chip text-koa-green-dark",
  honey: "bg-koa-honey text-koa-wood",
  wood: "bg-koa-wood-pin text-koa-wood",
  danger: "bg-koa-error-bg text-koa-error-text",
  muted: "bg-koa-panel text-koa-muted",
};

export function KoaBadge({
  variant = "green",
  className = "",
  children,
  ...props
}: KoaBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold leading-none ${badgeClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
