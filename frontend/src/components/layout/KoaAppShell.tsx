"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Home,
  Layers,
  LogOut,
  Menu,
  Timer,
  User,
  X,
} from "lucide-react";
import { KoalaMascot } from "@/components/auth/WoodBrandPanel";
import {
  getAuthToken,
  getStoredUser,
  logoutRequest,
  type AuthUser,
} from "@/lib/api";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/dashboard", icon: Home },
  { label: "Mata Kuliah", href: "/mata-kuliah", icon: BookOpen },
  { label: "Kuis", href: "/kuis", icon: ClipboardCheck },
  { label: "Flashcard", href: "/flashcard", icon: Layers },
  { label: "Kalender & Tugas", href: "/kalender", icon: CalendarDays },
  { label: "Pomodoro", href: "/pomodoro", icon: Timer },
  { label: "Profil", href: "/profil", icon: User },
];

interface KoaAppShellProps {
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: (user: AuthUser) => React.ReactNode;
}

export function KoaAppShell({
  title,
  subtitle,
  headerAction,
  children,
}: KoaAppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    const stored = getStoredUser();
    if (!token || !stored) {
      router.replace("/login");
      return;
    }
    setUser(stored);
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);
    await logoutRequest();
    router.replace("/login");
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-koa-canvas">
        <div className="flex items-center gap-3 rounded-2xl border border-koa-border bg-koa-card px-5 py-3 text-sm font-semibold text-koa-muted">
          <KoalaMascot size={32} />
          <span>Memuat ruang belajar...</span>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-koa-wood text-white">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-5 pt-6 pb-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/15">
              <KoalaMascot size={34} />
            </div>
            <div>
              <p className="font-display text-xl font-semibold leading-tight tracking-tight text-white">
                KoaLearn
              </p>
              <p className="text-[11px] font-semibold text-koa-wood-text/80">
                Ruang Belajar Santai
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-koa-wood-text hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Navigasi utama" className="space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-all ${
                  isActive
                    ? "bg-koa-wood-active text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                    : "text-koa-wood-text/90 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon
                  size={18}
                  className={isActive ? "text-koa-honey" : "text-koa-wood-text/80"}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User mini footer */}
      <div className="p-3">
        <div className="rounded-2xl bg-black/15 p-3 ring-1 ring-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-koa-honey font-display text-sm font-bold text-koa-wood">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-koa-wood-text/80">
                {user.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-koa-wood-text transition-colors hover:bg-koa-error-text hover:text-white disabled:opacity-60 cursor-pointer"
          >
            <LogOut size={14} />
            <span>{loggingOut ? "Keluar..." : "Keluar dari akun"}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-koa-canvas text-koa-text lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-[252px] lg:shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Topbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-koa-wood px-4 py-3 text-white shadow-sm lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12">
            <KoalaMascot size={28} />
          </div>
          <span className="font-display text-lg font-semibold">KoaLearn</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Buka menu navigasi"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white cursor-pointer"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-koa-text/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-[264px] max-w-[82vw]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-6xl">
          {(title || headerAction) && (
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {title && (
                  <h1 className="font-display text-2xl font-semibold text-koa-text sm:text-[28px]">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="mt-0.5 text-sm text-koa-muted">{subtitle}</p>
                )}
              </div>
              {headerAction && <div className="shrink-0">{headerAction}</div>}
            </div>
          )}

          {children(user)}
        </div>
      </main>
    </div>
  );
}
