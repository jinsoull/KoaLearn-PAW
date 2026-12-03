"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Layers,
  Timer,
} from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaBadge } from "@/components/ui/KoaBadge";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoalaMascot } from "@/components/auth/WoodBrandPanel";
import { WeeklyStreakCard } from "@/components/dashboard/WeeklyStreakCard";
import {
  DEFAULT_WEEKLY_STREAK,
  INITIAL_MATA_KULIAH,
  INITIAL_TUGAS,
  loadWeeklyStreak,
  saveWeeklyStreak,
  type StreakDay,
  type TugasItem,
} from "@/lib/studyData";

export default function DashboardPage() {
  const [streakDays, setStreakDays] = useState<StreakDay[]>(
    DEFAULT_WEEKLY_STREAK
  );
  const [tugasList, setTugasList] = useState<TugasItem[]>(INITIAL_TUGAS);

  useEffect(() => {
    setStreakDays(loadWeeklyStreak());
  }, []);

  function handleCheckInToday() {
    setStreakDays((prev) => {
      const updated = prev.map((day) => {
        if (!day.isToday) return day;
        const nextDone = !day.selesai;
        return {
          ...day,
          selesai: nextDone,
          menit: nextDone ? 30 : 0,
          mood: nextDone ? ("semangat" as const) : ("fokus" as const),
        };
      });
      saveWeeklyStreak(updated);
      return updated;
    });
  }

  function toggleTugas(id: number) {
    setTugasList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selesai: !item.selesai } : item
      )
    );
  }

  const activeStreak = streakDays.filter((d) => d.selesai).length;
  const pendingTugas = tugasList.filter((t) => !t.selesai).length;

  return (
    <KoaAppShell
      title="Beranda"
      subtitle="Pantau progres belajar, streak mingguan, dan jadwal tugasmu."
    >
      {(user) => (
        <div className="space-y-6">
          {/* Hero Welcome Card dengan Koala Mengintip */}
          <KoaCard variant="green" className="overflow-hidden">
            <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div className="max-w-xl">
                <KoaBadge variant="honey" className="mb-3">
                  <Flame size={13} />
                  <span>Target harian · 45 menit/hari</span>
                </KoaBadge>
                <h2 className="font-display text-2xl font-semibold leading-snug text-white sm:text-[28px]">
                  Halo, {user.name}! Siap lanjut belajar hari ini?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                  Kamu sudah menjaga streak{" "}
                  <strong className="text-koa-honey">
                    {activeStreak} hari
                  </strong>{" "}
                  minggu ini. Lanjutkan latihan kuis atau buka flashcard biar
                  materi makin nempel!
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link href="/kuis">
                    <KoaButton
                      variant="brown"
                      className="h-10 bg-koa-wood px-4 text-sm hover:bg-koa-wood-active"
                    >
                      <ClipboardCheck size={16} />
                      <span>Mulai Kuis</span>
                    </KoaButton>
                  </Link>
                  <Link href="/flashcard">
                    <KoaButton
                      variant="mint"
                      className="h-10 bg-white/95 px-4 text-sm text-koa-green-dark hover:bg-white"
                    >
                      <Layers size={16} />
                      <span>Buka Flashcard</span>
                    </KoaButton>
                  </Link>
                </div>
              </div>

              {/* Peeking Koala Illustration */}
              <div className="hidden shrink-0 items-end md:flex">
                <div className="relative flex h-32 w-32 items-center justify-center rounded-3xl bg-white/15 ring-1 ring-white/25 backdrop-blur-[2px]">
                  <KoalaMascot size={96} />
                </div>
              </div>
            </div>
          </KoaCard>

          {/* 4 Stat Summary Cards */}
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <KoaCard className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-koa-muted">
                  Streak Belajar
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-koa-honey/60 text-koa-wood">
                  <Flame size={18} />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-semibold text-koa-text">
                {activeStreak} Hari
              </p>
              <p className="mt-0.5 text-xs font-semibold text-koa-green">
                Konsisten minggu ini
              </p>
            </KoaCard>

            <KoaCard className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-koa-muted">
                  Kuis Selesai
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-koa-chip text-koa-green">
                  <ClipboardCheck size={18} />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-semibold text-koa-text">
                8 / 12
              </p>
              <p className="mt-0.5 text-xs font-semibold text-koa-muted">
                Rata-rata skor 86%
              </p>
            </KoaCard>

            <KoaCard className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-koa-muted">
                  Flashcard Hafal
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-koa-wood-pin text-koa-wood">
                  <Layers size={18} />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-semibold text-koa-text">
                42 Kartu
              </p>
              <p className="mt-0.5 text-xs font-semibold text-koa-muted">
                Dari 3 dek aktif
              </p>
            </KoaCard>

            <KoaCard className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-koa-muted">
                  Tugas Aktif
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-koa-error-bg text-koa-error-text">
                  <CalendarClock size={18} />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-semibold text-koa-text">
                {pendingTugas} Tugas
              </p>
              <p className="mt-0.5 text-xs font-semibold text-koa-muted">
                {tugasList.length - pendingTugas} sudah selesai
              </p>
            </KoaCard>
          </div>

          {/* Weekly Streak Widget */}
          <WeeklyStreakCard
            days={streakDays}
            onCheckInToday={handleCheckInToday}
          />

          {/* Lower 2-column Grid: Mata Kuliah & Tugas / Akses Cepat */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Lanjutkan Mata Kuliah */}
            <KoaCard className="lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-koa-text">
                    Lanjutkan Mata Kuliah
                  </h2>
                  <p className="text-xs text-koa-muted">
                    Materi kuliah yang terakhir kamu pelajari
                  </p>
                </div>
                <Link
                  href="/mata-kuliah"
                  className="inline-flex items-center gap-1 text-xs font-bold text-koa-green hover:underline"
                >
                  <span>Lihat semua</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="space-y-3">
                {INITIAL_MATA_KULIAH.map((mk) => {
                  const pct = Math.round(
                    (mk.selesaiMateri / mk.totalMateri) * 100
                  );
                  return (
                    <div
                      key={mk.id}
                      className="rounded-2xl border border-koa-border bg-koa-canvas/60 p-4 transition-colors hover:border-koa-green/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                            style={{ backgroundColor: mk.warna }}
                          >
                            <BookOpen size={18} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-koa-muted">
                              {mk.kode} · {mk.terakhirDibuka}
                            </p>
                            <h3 className="font-display text-base font-semibold text-koa-text">
                              {mk.nama}
                            </h3>
                          </div>
                        </div>
                        <KoaBadge variant="green">{pct}%</KoaBadge>
                      </div>

                      <div className="mt-3">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-koa-border/70">
                          <div
                            className="h-full rounded-full bg-koa-green transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-koa-muted">
                          {mk.selesaiMateri} dari {mk.totalMateri} materi
                          selesai
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </KoaCard>

            {/* Tugas Mendatang & Shortcut Pomodoro */}
            <div className="space-y-6 lg:col-span-5">
              <KoaCard watermark>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-koa-text">
                      Daftar Tugas
                    </h2>
                    <p className="text-xs text-koa-muted">
                      Klik tugas untuk menandai selesai
                    </p>
                  </div>
                  <Link
                    href="/kalender"
                    className="inline-flex items-center gap-1 text-xs font-bold text-koa-green hover:underline"
                  >
                    <span>Kalender</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {tugasList.map((tugas) => (
                    <button
                      key={tugas.id}
                      type="button"
                      onClick={() => toggleTugas(tugas.id)}
                      className="flex w-full items-start gap-3 rounded-2xl border border-koa-border bg-koa-canvas/60 p-3.5 text-left transition-colors hover:border-koa-green/40 cursor-pointer"
                    >
                      <CheckCircle2
                        size={19}
                        className={`mt-0.5 shrink-0 ${
                          tugas.selesai ? "text-koa-green" : "text-koa-border"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-bold ${
                            tugas.selesai
                              ? "text-koa-muted line-through"
                              : "text-koa-text"
                          }`}
                        >
                          {tugas.judul}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="text-xs text-koa-muted">
                            {tugas.mataKuliah}
                          </span>
                          <KoaBadge
                            variant={
                              tugas.selesai
                                ? "muted"
                                : tugas.prioritas === "tinggi"
                                  ? "danger"
                                  : "wood"
                            }
                            className="px-2 py-0.5 text-[11px]"
                          >
                            {tugas.selesai ? "Selesai" : tugas.deadline}
                          </KoaBadge>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </KoaCard>

              <KoaCard variant="wood">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-koa-honey">
                      Sesi Fokus 25 Menit
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-white">
                      Pomodoro Kepala Koala
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-koa-wood-text">
                      Atur ritme belajar 25 menit fokus dan 5 menit istirahat
                      biar nggak gampang capek.
                    </p>
                  </div>
                  <Link href="/pomodoro" className="shrink-0">
                    <KoaButton
                      variant="primary"
                      className="h-10 px-4 text-xs sm:text-sm"
                    >
                      <Timer size={16} />
                      <span>Mulai</span>
                    </KoaButton>
                  </Link>
                </div>
              </KoaCard>
            </div>
          </div>
        </div>
      )}
    </KoaAppShell>
  );
}
