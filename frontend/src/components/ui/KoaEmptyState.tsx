import React from "react";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoalaAvatar } from "@/components/ui/KoalaAvatar";

interface KoaEmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function KoaEmptyState({ title, description, action }: KoaEmptyStateProps) {
  return (
    <KoaCard className="py-10 text-center">
      <KoalaAvatar size={88} />
      <h2 className="mt-4 font-display text-lg font-semibold text-koa-text">{title}</h2>
      {description && <p className="mt-1 text-sm text-koa-muted">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </KoaCard>
  );
}
