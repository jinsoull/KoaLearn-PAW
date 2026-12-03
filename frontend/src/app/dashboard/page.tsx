"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { KoalaMascot } from "@/components/auth/WoodBrandPanel";
import { KoaButton } from "@/components/ui/KoaButton";
import {
  getStoredUser,
  getAuthToken,
  logoutRequest,
  type AuthUser,
} from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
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

  if (!user) return null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-koa-canvas p-6">
      <div className="w-full max-w-lg rounded-[20px] border border-koa-border bg-koa-card p-8 shadow-[0_4px_14px_rgba(44,35,29,0.05)]">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-koa-chip">
            <KoalaMascot size={48} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-koa-green">
              Berhasil Masuk · Laravel Sanctum
            </p>
            <h1 className="font-display text-2xl font-semibold text-koa-text">
              Halo, {user.name}!
            </h1>
            <p className="text-sm text-koa-muted">{user.email}</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-koa-panel p-4 text-sm text-koa-text">
          Sesi autentikasi aktif. Halaman Beranda lengkap (Materi, Kuis,
          Flashcard, Kalender, Pomodoro) siap diintegrasikan di tahap berikutnya.
        </div>

        <div className="mt-6 flex justify-end">
          <KoaButton
            variant="danger"
            onClick={handleLogout}
            isLoading={loggingOut}
            loadingText="Keluar..."
          >
            <LogOut size={16} />
            <span>Keluar dari akun</span>
          </KoaButton>
        </div>
      </div>
    </div>
  );
}
