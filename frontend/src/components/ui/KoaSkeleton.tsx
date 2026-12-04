import React from "react";

/** Pemakaian: <KoaSkeleton className="h-6 w-40" /> */
export function KoaSkeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-koa-border motion-reduce:animate-none ${className}`}
    />
  );
}

export function KoaSkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Memuat data" className="space-y-4">
      {Array.from({ length: rows }, (_, i) => (
        <KoaSkeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  );
}
