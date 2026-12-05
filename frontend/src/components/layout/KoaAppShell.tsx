"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Home,
  Layers,
  LogOut,
  Menu,
  Shield,
  Timer,
  User,
  X,
} from "lucide-react";
import { KoalaMascot } from "@/components/auth/WoodBrandPanel";
import {
  AVATAR_UPDATED_EVENT,
  DEFAULT_AVATAR_CONFIG,
  KoalaAvatar,
  loadAvatarConfig,
  type KoalaAvatarConfig,
} from "@/components/ui/KoalaAvatar";
import {
  getAuthToken,
  getStoredUser,
  logoutRequest,
  type AuthUser,
} from "@/lib/api";
import { fetchStreakSummary } from "@/lib/studyApi";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/dashboard", icon: Home },
  { label: "Materi", href: "/mata-kuliah", icon: BookOpen },
  { label: "Kuis", href: "/kuis", icon: CheckSquare },
  { label: "Flashcard", href: "/flashcard", icon: Layers },
  { label: "Kalender", href: "/kalender", icon: CalendarDays },
  { label: "Pomodoro", href: "/pomodoro", icon: Timer },
  { label: "Profil", href: "/profil", icon: User },
  { label: "Admin", href: "/admin", icon: Shield },
];

function SidebarDoodleBg() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      viewBox="0 0 232 900"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* Top-right eucalyptus branch & soft circle */}
      <circle cx="218" cy="70" r="56" fill="#FFFFFF" opacity="0.04" />
      <path
        d="M224 14C206 54 198 104 196 154"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse
        cx="184"
        cy="82"
        rx="13"
        ry="21"
        transform="rotate(-24 184 82)"
        fill="#FFFFFF"
        fillOpacity="0.08"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />
      <ellipse
        cx="212"
        cy="122"
        rx="12"
        ry="19"
        transform="rotate(20 212 122)"
        fill="#FFFFFF"
        fillOpacity="0.08"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />

      {/* Sparkles */}
      <path
        d="M184 206L187 215L196 218L187 221L184 230L181 221L172 218L181 215L184 206Z"
        fill="#FFE382"
        fillOpacity="0.55"
      />
      <path
        d="M46 644L48.5 651.5L56 654L48.5 656.5L46 664L43.5 656.5L36 654L43.5 651.5L46 644Z"
        fill="#FFE382"
        fillOpacity="0.5"
      />
      <circle cx="194" cy="638" r="3" fill="#FFE382" fillOpacity="0.45" />

      {/* Mid-right Koala outline */}
      <g opacity="0.18" transform="translate(154 294) rotate(-8)">
        <circle cx="10" cy="14" r="9" stroke="#FFFFFF" strokeWidth="1.6" />
        <circle cx="44" cy="14" r="9" stroke="#FFFFFF" strokeWidth="1.6" />
        <ellipse cx="27" cy="24" rx="18" ry="15" stroke="#FFFFFF" strokeWidth="1.6" />
        <circle cx="21" cy="22" r="1.5" fill="#FFFFFF" />
        <circle cx="33" cy="22" r="1.5" fill="#FFFFFF" />
        <ellipse cx="27" cy="26" rx="3" ry="4" stroke="#FFFFFF" strokeWidth="1.4" />
      </g>

      {/* Bottom-left eucalyptus branch */}
      <circle cx="8" cy="560" r="64" fill="#FFFFFF" opacity="0.04" />
      <path
        d="M6 480C22 528 30 578 24 634"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse
        cx="38"
        cy="546"
        rx="12"
        ry="19"
        transform="rotate(24 38 546)"
        fill="#FFFFFF"
        fillOpacity="0.08"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />
      <ellipse
        cx="14"
        cy="594"
        rx="12"
        ry="18"
        transform="rotate(-18 14 594)"
        fill="#FFFFFF"
        fillOpacity="0.08"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />

      {/* Lower-right Koala outline */}
      <g opacity="0.16" transform="translate(142 696) rotate(8)">
        <circle cx="10" cy="14" r="9" stroke="#FFFFFF" strokeWidth="1.6" />
        <circle cx="44" cy="14" r="9" stroke="#FFFFFF" strokeWidth="1.6" />
        <ellipse cx="27" cy="24" rx="18" ry="15" stroke="#FFFFFF" strokeWidth="1.6" />
        <ellipse cx="27" cy="26" rx="3" ry="4" stroke="#FFFFFF" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

function CornerKoalaWatermark({ mood }: { mood: "star" | "wink" | "calm" }) {
  return (
    <svg
      width="170"
      height="135"
      viewBox="0 0 170 135"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none fixed right-2 bottom-0 z-0 hidden select-none opacity-65 lg:block"
    >
      {/* Golden sparkle */}
      <path
        d="M28 42L31 50L39 53L31 56L28 64L25 56L17 53L25 50L28 42Z"
        fill="#F2D16B"
        fillOpacity="0.65"
      />
      {/* Left leaf */}
      <path
        d="M36 96C26 88 20 104 28 118C35 129 48 124 50 112C51 102 44 99 36 96Z"
        fill="#CFE8D7"
        stroke="#8BBF9F"
        strokeWidth="1.8"
      />
      {/* Right stem & leaf */}
      <path
        d="M150 28C144 58 142 94 148 132"
        stroke="#8BBF9F"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse
        cx="154"
        cy="92"
        rx="12"
        ry="18"
        transform="rotate(18 154 92)"
        fill="#CFE8D7"
        stroke="#8BBF9F"
        strokeWidth="1.8"
      />
      {/* Koala Head */}
      <g transform="translate(52 44) rotate(-8)">
        <circle cx="16" cy="24" r="14" fill="#D5D8D5" stroke="#A6ABA7" strokeWidth="2" />
        <circle cx="72" cy="24" r="14" fill="#D5D8D5" stroke="#A6ABA7" strokeWidth="2" />
        <circle cx="16" cy="24" r="8" fill="#E9ECE9" />
        <circle cx="72" cy="24" r="8" fill="#E9ECE9" />
        <ellipse cx="44" cy="36" rx="28" ry="24" fill="#DFE2DF" stroke="#A6ABA7" strokeWidth="2" />
        {mood === "star" ? (
          <>
            <path d="M31 28L33.5 33L38.5 35.5L33.5 38L31 43L28.5 38L23.5 35.5L28.5 33L31 28Z" fill="#D8B95B" />
            <path d="M57 28L59.5 33L64.5 35.5L59.5 38L57 43L54.5 38L49.5 35.5L54.5 33L57 28Z" fill="#D8B95B" />
          </>
        ) : mood === "wink" ? (
          <>
            <circle cx="32" cy="34" r="3.2" fill="#8E948F" />
            <path d="M53 31L59 34.5L53 38" stroke="#8E948F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <path d="M27 35C29.5 37.5 33.5 37.5 36 35" stroke="#8E948F" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M52 35C54.5 37.5 58.5 37.5 61 35" stroke="#8E948F" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        <ellipse cx="44" cy="43" rx="6.5" ry="8.5" fill="#9A9E9B" />
      </g>
    </svg>
  );
}

interface KoaAppShellProps {
  streakCount?: number;
  rightPanel?: React.ReactNode;
  cornerKoala?: "star" | "wink" | "calm";
  children: (user: AuthUser) => React.ReactNode;
}

export function KoaAppShell({
  streakCount,
  rightPanel,
  cornerKoala,
  children,
}: KoaAppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [avatarConfig, setAvatarConfig] = useState<KoalaAvatarConfig>(
    DEFAULT_AVATAR_CONFIG
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  // Streak asli dari server (dipakai kalau halaman tidak mengirim streakCount).
  const [streakApi, setStreakApi] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchStreakSummary()
      .then((res) => {
        if (active) setStreakApi(res.streak_aktif);
      })
      .catch(() => {
        // Server belum bisa dihubungi: tampilkan 0, bukan angka palsu.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    const stored = getStoredUser();
    if (!token || !stored) {
      router.replace("/login");
      return;
    }
    setUser(stored);
    setAvatarConfig(loadAvatarConfig());

    function handleAvatarSync() {
      setAvatarConfig(loadAvatarConfig());
    }
    window.addEventListener(AVATAR_UPDATED_EVENT, handleAvatarSync);
    return () =>
      window.removeEventListener(AVATAR_UPDATED_EVENT, handleAvatarSync);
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
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-koa-wood text-white">
      <SidebarDoodleBg />

      <div className="relative z-10">
        {/* Brand */}
        <div className="flex items-center justify-between px-5 pt-7 pb-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            onClick={() => setMobileOpen(false)}
          >
            <KoalaMascot size={36} />
            <span className="font-display text-[22px] font-semibold tracking-tight text-white">
              KoaLearn
            </span>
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
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-all ${
                  isActive
                    ? "bg-koa-wood-active text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
                    : "text-koa-wood-text/90 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon
                  size={17}
                  className={isActive ? "text-white" : "text-koa-wood-text/80"}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Streak Card (sesuai Figma) + Tombol Keluar ringkas */}
      <div className="relative z-10 space-y-2.5 p-4">
        <div className="rounded-2xl bg-[#70503D]/90 p-4 ring-1 ring-white/10">
          <p className="text-xs font-semibold text-koa-wood-text/85">
            Streak kamu
          </p>
          <p className="mt-1 font-display text-[26px] font-semibold leading-none text-white">
            {streakCount ?? streakApi ?? 0} hari
          </p>
          <p className="mt-2 text-xs font-semibold text-koa-honey">
            Sedikit-sedikit, asal jalan.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-black/15 px-3 py-2">
          <Link
            href="/profil"
            onClick={() => setMobileOpen(false)}
            className="flex min-w-0 items-center gap-2.5"
          >
            <KoalaAvatar
              outfit={avatarConfig.outfit}
              border={avatarConfig.border}
              anim={avatarConfig.anim}
              size={32}
            />
            <span className="truncate text-xs font-bold text-white">
              {avatarConfig.displayName || user.name}
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Keluar dari akun"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-koa-wood-text/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50 cursor-pointer"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-koa-canvas text-koa-text lg:flex">
      {/* Desktop Sidebar (232px sesuai Figma) */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-[232px] lg:shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Topbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-koa-wood px-4 py-3 text-white shadow-sm lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <KoalaMascot size={30} />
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
            className="h-full w-[248px] max-w-[82vw]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative min-w-0 flex-1 xl:flex">
        <main className="relative z-10 min-w-0 flex-1 px-5 py-6 sm:px-8 lg:py-8">
          {children(user)}
        </main>
        {cornerKoala && !rightPanel && (
          <CornerKoalaWatermark mood={cornerKoala} />
        )}

        {/* Optional Bullet-Journal Right Panel (300px sesuai Figma) */}
        {rightPanel && (
          <aside className="relative overflow-hidden border-t border-koa-border bg-[#ECF4EC] px-5 py-6 xl:w-[300px] xl:shrink-0 xl:border-t-0 xl:border-l">
            {/* Subtle bullet-journal dot grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "radial-gradient(#B9CDBB 1.2px, transparent 1.2px)",
                backgroundSize: "22px 22px",
              }}
            />
            <div className="relative z-10">{rightPanel}</div>
          </aside>
        )}
      </div>
    </div>
  );
}