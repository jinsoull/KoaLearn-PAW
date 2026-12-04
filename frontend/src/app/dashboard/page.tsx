"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Layers,
  Plus,
  Star,
  Timer,
} from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  AVATAR_UPDATED_EVENT,
  DEFAULT_AVATAR_CONFIG,
  KoalaAvatar,
  loadAvatarConfig,
  type KoalaAvatarConfig,
} from "@/components/ui/KoalaAvatar";
import {
  WeeklyStreakCard,
  type WeeklyDayItem,
} from "@/components/dashboard/WeeklyStreakCard";
import {
  fetchFlashcardDecks,
  fetchKuisList,
  fetchStreakSummary,
} from "@/lib/studyApi";
import {
  fetchDashboardSummary,
  fetchProfile,
  type DashboardSummary,
} from "@/lib/profileApi";
import { listMateri, setBookmark, type MateriDto } from "@/lib/materiApi";
import { createTugas, listTugas, type TugasApi } from "@/lib/tugasApi";
import type { FlashcardDeck, QuizSet } from "@/lib/studyData";

interface JadwalItem {
  id: number;
  judul: string;
  waktu: string;
  kategori: "Tugas" | "UTS" | "UAS";
}

const EMPTY_WEEKLY_DAYS: WeeklyDayItem[] = [
  { key: "sen", label: "Sen", menit: 0, selesai: false, expression: "zzz" },
  { key: "sel", label: "Sel", menit: 0, selesai: false, expression: "zzz" },
  { key: "rab", label: "Rab", menit: 0, selesai: false, expression: "zzz" },
  { key: "kam", label: "Kam", menit: 0, selesai: false, expression: "zzz" },
  { key: "jum", label: "Jum", menit: 0, selesai: false, expression: "zzz" },
  { key: "sab", label: "Sab", menit: 0, selesai: false, expression: "zzz" },
  { key: "min", label: "Min", menit: 0, selesai: false, expression: "zzz" },
];

function dateInputValue(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDeadlineLabel(dateStr: string): string {
  if (!dateStr) return "Belum diatur";
  const [year, month, day] = dateStr.split("-").map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Besok";
  if (diffDays > 1 && diffDays <= 14) return `${diffDays} hari lagi`;

  return target.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

function toJadwalItem(task: TugasApi): JadwalItem {
  return {
    id: task.id,
    judul: task.judul,
    waktu: formatDeadlineLabel(task.tanggal),
    kategori: task.kategori,
  };
}

function SleepyHeroKoala() {
  return (
    <svg width="82" height="82" viewBox="0 0 82 82" fill="none" aria-hidden="true">
      <circle cx="17" cy="36" r="14" fill="#B6C0B8" />
      <circle cx="65" cy="36" r="14" fill="#B6C0B8" />
      <circle cx="17" cy="36" r="8" fill="#DCE2DD" />
      <circle cx="65" cy="36" r="8" fill="#DCE2DD" />
      <ellipse cx="41" cy="44" rx="25" ry="22" fill="#C2CCC4" />
      <path d="M28 41C30 43.5 33 43.5 35 41" stroke="#36423A" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M47 41C49 43.5 52 43.5 54 41" stroke="#36423A" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="41" cy="49" rx="5.5" ry="7.2" fill="#3D4640" />
    </svg>
  );
}

function PeekingKoalaWidget({
  achievedDays,
}: {
  achievedDays: number;
}) {
  return (
    <div className="relative pt-11">
      {/* Peeking Koala Head */}
      <svg
        width="124"
        height="72"
        viewBox="0 0 124 72"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 z-10 -translate-x-1/2"
      >
        {/* Sparkle */}
        <path
          d="M95 8L97 14L103 16L97 18L95 24L93 18L87 16L93 14L95 8Z"
          fill="#F2C84B"
        />
        {/* Ears */}
        <circle cx="28" cy="34" r="16" fill="#BDB9B4" stroke="#4D423C" strokeWidth="2" />
        <circle cx="96" cy="34" r="16" fill="#BDB9B4" stroke="#4D423C" strokeWidth="2" />
        <circle cx="28" cy="34" r="9" fill="#EBD8CF" />
        <circle cx="96" cy="34" r="9" fill="#EBD8CF" />
        {/* Head */}
        <path
          d="M32 58C32 36 44 22 62 22C80 22 92 36 92 58"
          fill="#C5C0BA"
          stroke="#4D423C"
          strokeWidth="2"
        />
        {/* Eyes (left open, right wink) */}
        <circle cx="50" cy="42" r="3" fill="#2C231D" />
        <path
          d="M71 39L77 42.5L71 46"
          stroke="#2C231D"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Nose */}
        <ellipse cx="62" cy="49" rx="5.5" ry="7" fill="#3F332C" />
        {/* Paws gripping top border */}
        <ellipse cx="39" cy="59" rx="9" ry="5.5" fill="#C5C0BA" stroke="#4D423C" strokeWidth="1.8" />
        <ellipse cx="85" cy="59" rx="9" ry="5.5" fill="#C5C0BA" stroke="#4D423C" strokeWidth="1.8" />
      </svg>

      {/* Cream Target Card */}
      <div className="relative rounded-2xl border-[1.8px] border-[#D49F3F] bg-[#FFF8DF] px-4 pt-6 pb-4 text-center shadow-[0_4px_14px_rgba(184,123,59,0.12)]">
        <p className="font-display text-sm font-semibold text-[#6F4817]">
          Target hari ini · {achievedDays}/7 hari
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-[#7E633D]">
          {achievedDays >= 7
            ? "Keren! Target belajar minggu ini sudah penuh!"
            : achievedDays > 0
              ? "Selesaikan satu sesi belajar lagi untuk menambah hari aktif."
              : "Mulai sesi Pomodoro untuk mencatat aktivitas belajar minggu ini."}
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [weeklyDays, setWeeklyDays] =
    useState<WeeklyDayItem[]>(EMPTY_WEEKLY_DAYS);
  const [streakAktifApi, setStreakAktifApi] = useState<number | null>(null);
  const [streakError, setStreakError] = useState("");
  const [jadwalList, setJadwalList] = useState<JadwalItem[]>([]);
  const [jadwalLoading, setJadwalLoading] = useState(true);
  const [jadwalError, setJadwalError] = useState("");
  const [savingJadwal, setSavingJadwal] = useState(false);
  const [featuredMaterial, setFeaturedMaterial] = useState<MateriDto | null>(null);
  const [materialLoading, setMaterialLoading] = useState(true);
  const [materialError, setMaterialError] = useState("");
  const [featuredQuiz, setFeaturedQuiz] = useState<QuizSet | null>(null);
  const [featuredDeck, setFeaturedDeck] = useState<FlashcardDeck | null>(null);
  const [studyDataLoading, setStudyDataLoading] = useState(true);
  const [studyDataError, setStudyDataError] = useState("");
  const [avatarConfig, setAvatarConfig] = useState<KoalaAvatarConfig>(
    DEFAULT_AVATAR_CONFIG
  );

  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    // Kalau server mati, kartu ringkasan tetap menampilkan "—".
    fetchDashboardSummary().then(setSummary).catch(() => setSummary(null));
    fetchProfile().catch(() => {});

    // Keep the server-rendered avatar stable until browser storage is available.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAvatarConfig(loadAvatarConfig());
    function sync() {
      setAvatarConfig(loadAvatarConfig());
    }
    window.addEventListener(AVATAR_UPDATED_EVENT, sync);

    let active = true;
    fetchStreakSummary()
      .then((res) => {
        if (!active) return;
        if (res.minggu_ini.length === 7) {
          setWeeklyDays(res.minggu_ini);
          setStreakAktifApi(res.streak_aktif);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setStreakError(
          error instanceof Error ? error.message : "Streak gagal dimuat."
        );
      });

    listTugas()
      .then((tasks) => {
        if (active) {
          setJadwalList(tasks.filter((task) => !task.selesai).map(toJadwalItem));
          setJadwalError("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setJadwalError(
            error instanceof Error ? error.message : "Agenda gagal dimuat."
          );
        }
      })
      .finally(() => {
        if (active) setJadwalLoading(false);
      });

    listMateri()
      .then((materials) => {
        if (active) setFeaturedMaterial(materials[0] ?? null);
      })
      .catch((error: unknown) => {
        if (active) {
          setMaterialError(
            error instanceof Error ? error.message : "Materi gagal dimuat."
          );
        }
      })
      .finally(() => {
        if (active) setMaterialLoading(false);
      });

    Promise.allSettled([fetchKuisList(), fetchFlashcardDecks()])
      .then(([quizResult, deckResult]) => {
        if (!active) return;
        const errors: string[] = [];

        if (quizResult.status === "fulfilled") {
          setFeaturedQuiz(quizResult.value.kuis[0] ?? null);
        } else {
          errors.push(
            quizResult.reason instanceof Error
              ? `Kuis: ${quizResult.reason.message}`
              : "Kuis gagal dimuat."
          );
        }

        if (deckResult.status === "fulfilled") {
          setFeaturedDeck(deckResult.value.decks[0] ?? null);
        } else {
          errors.push(
            deckResult.reason instanceof Error
              ? `Flashcard: ${deckResult.reason.message}`
              : "Flashcard gagal dimuat."
          );
        }

        setStudyDataError(errors.join(" "));
      })
      .finally(() => {
        if (active) setStudyDataLoading(false);
      });

    return () => {
      active = false;
      window.removeEventListener(AVATAR_UPDATED_EVENT, sync);
    };
  }, []);

  // Modal Tambah Tugas & Jadwal (reuse KoaModal & KoaInput)
  const [modalOpen, setModalOpen] = useState(false);
  const [judulBaru, setJudulBaru] = useState("");
  const [tanggalBaru, setTanggalBaru] = useState("");
  const [kategoriBaru, setKategoriBaru] =
    useState<JadwalItem["kategori"]>("Tugas");

  function openTambahModal() {
    if (!tanggalBaru) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setTanggalBaru(dateInputValue(tomorrow));
    }
    setModalOpen(true);
  }

  const achievedDays = weeklyDays.filter((d) => d.selesai).length;
  const displayStreakCount = streakAktifApi ?? 0;

  async function handleToggleBookmark() {
    if (!featuredMaterial) return;
    const previous = featuredMaterial;
    setFeaturedMaterial({ ...previous, bookmarked: !previous.bookmarked });
    setMaterialError("");
    try {
      await setBookmark(previous.id);
    } catch (error) {
      setFeaturedMaterial(previous);
      setMaterialError(
        error instanceof Error ? error.message : "Bookmark materi gagal diperbarui."
      );
    }
  }

  async function handleTambahJadwal(e: React.FormEvent) {
    e.preventDefault();
    if (!judulBaru.trim() || !tanggalBaru) return;
    setSavingJadwal(true);
    setJadwalError("");
    try {
      const task = await createTugas({
        judul: judulBaru.trim(),
        tanggal: tanggalBaru,
        kategori: kategoriBaru,
      });
      setJadwalList((prev) => [toJadwalItem(task), ...prev]);
      setJudulBaru("");
      setTanggalBaru("");
      setKategoriBaru("Tugas");
      setModalOpen(false);
    } catch (error) {
      setJadwalError(
        error instanceof Error ? error.message : "Jadwal gagal disimpan."
      );
    } finally {
      setSavingJadwal(false);
    }
  }

  const rightPanel = (
    <div className="space-y-6 pb-10">
      {/* Tugas & jadwal */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[17px] font-semibold text-koa-text">
            Tugas &amp; jadwal
          </h2>
          <button
            type="button"
            onClick={openTambahModal}
            className="inline-flex items-center gap-1 rounded-full bg-koa-green px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-koa-green-dark cursor-pointer"
          >
            <Plus size={13} />
            <span>Tambah</span>
          </button>
        </div>

        {jadwalLoading ? (
          <p className="text-xs font-semibold text-koa-muted">Memuat agenda...</p>
        ) : jadwalError ? (
          <p role="alert" className="text-xs font-semibold text-koa-error-text">
            {jadwalError}
          </p>
        ) : jadwalList.length === 0 ? (
          <p className="rounded-2xl border border-koa-border/80 bg-white p-3 text-xs text-koa-muted">
            Belum ada agenda. Tambahkan tugas melalui{" "}
            <Link href="/kalender" className="font-bold text-koa-green-dark underline">
              Kalender
            </Link>
            .
          </p>
        ) : (
          <div className="space-y-2.5">
          {jadwalList.slice(0, 3).map((item) => {
            const barColor =
              item.kategori === "Tugas"
                ? "bg-koa-green"
                : item.kategori === "UTS"
                  ? "bg-[#E2AD3B]"
                  : "bg-[#D95A52]";
            const pillStyle =
              item.kategori === "Tugas"
                ? "bg-[#DCF3E6] text-koa-green-dark"
                : item.kategori === "UTS"
                  ? "bg-[#FDF0D5] text-[#8E611B]"
                  : "bg-[#FCE4E2] text-[#B83B35]";

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-koa-border/80 bg-white px-3 py-2.5 shadow-[0_2px_8px_rgba(44,35,29,0.03)]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-8 w-1.5 shrink-0 rounded-full ${barColor}`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-koa-text">
                      {item.judul}
                    </p>
                    <p className="text-[11px] font-semibold text-koa-muted">
                      {item.waktu}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${pillStyle}`}
                >
                  {item.kategori}
                </span>
              </div>
            );
          })}
          </div>
        )}
      </section>

      {/* Ringkasan kamu (2x2 stat cards dengan lingkaran pastel pojok kanan atas) */}
      <section>
        <h2 className="mb-3 font-display text-[17px] font-semibold text-koa-text">
          Ringkasan kamu
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="relative overflow-hidden rounded-2xl border border-koa-border/80 bg-white p-3.5">
            <span className="pointer-events-none absolute -top-4 -right-4 h-12 w-12 rounded-full bg-[#DCF3E6]" />
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E4F5EC] text-koa-green">
              <Star size={14} />
            </span>
            <p className="mt-2.5 font-display text-[17px] font-semibold text-koa-text">
              {summary?.skor_kuis != null ? `${summary.skor_kuis} / 100` : "—"}
            </p>
            <p className="text-[11px] font-semibold text-koa-muted">Skor kuis</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-koa-border/80 bg-white p-3.5">
            <span className="pointer-events-none absolute -top-4 -right-4 h-12 w-12 rounded-full bg-[#EFE4D8]" />
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5ECE2] text-koa-wood">
              <FileText size={14} />
            </span>
            <p className="mt-2.5 font-display text-[17px] font-semibold text-koa-text">
              {summary?.total_materi != null ? `${summary.total_materi} file` : "—"}
            </p>
            <p className="text-[11px] font-semibold text-koa-muted">
              Total materi
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-koa-border/80 bg-white p-3.5">
            <span className="pointer-events-none absolute -top-4 -right-4 h-12 w-12 rounded-full bg-[#FDF0D5]" />
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF3DC] text-[#B87B3B]">
              <Layers size={14} />
            </span>
            <p className="mt-2.5 font-display text-[17px] font-semibold text-koa-text">
              {summary?.kartu_hafal != null
                ? `${summary.kartu_hafal} / ${summary.total_kartu}`
                : "—"}
            </p>
            <p className="text-[11px] font-semibold text-koa-muted">
              Kartu hafal
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-koa-border/80 bg-white p-3.5">
            <span className="pointer-events-none absolute -top-4 -right-4 h-12 w-12 rounded-full bg-[#DCF3E6]" />
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E4F5EC] text-koa-green">
              <Timer size={14} />
            </span>
            <p className="mt-2.5 font-display text-[17px] font-semibold text-koa-text">
              {summary?.menit_pomodoro != null
                ? `${Math.floor(summary.menit_pomodoro / 60)}j ${summary.menit_pomodoro % 60}m`
                : "—"}
            </p>
            <p className="text-[11px] font-semibold text-koa-muted">Pomodoro</p>
          </div>
        </div>
      </section>

      {streakError && (
        <p role="alert" className="text-xs font-semibold text-koa-error-text">
          {streakError}
        </p>
      )}

      {/* Peeking Koala Goal Widget */}
      <PeekingKoalaWidget achievedDays={achievedDays} />

      {/* Decorative bottom-right eucalyptus doodle */}
      <svg
        width="130"
        height="130"
        viewBox="0 0 130 130"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none fixed right-0 bottom-0 hidden opacity-70 xl:block"
      >
        <circle cx="110" cy="110" r="90" fill="#D5ECDD" fillOpacity="0.55" />
        <path
          d="M114 26C98 58 92 92 94 126"
          stroke="#7CB692"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <ellipse
          cx="82"
          cy="76"
          rx="10"
          ry="16"
          transform="rotate(-24 82 76)"
          stroke="#7CB692"
          strokeWidth="1.6"
        />
        <ellipse
          cx="108"
          cy="104"
          rx="9"
          ry="15"
          transform="rotate(20 108 104)"
          stroke="#7CB692"
          strokeWidth="1.6"
        />
      </svg>
    </div>
  );

  return (
    <KoaAppShell streakCount={displayStreakCount} rightPanel={rightPanel}>
      {(user) => (
        <div className="space-y-6">
          {/* Greeting Row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-koa-muted">
                Halo, {avatarConfig.displayName || user.name || "Koalaner"}
              </p>
              <h1 className="font-display text-[26px] font-semibold leading-tight text-koa-text sm:text-[30px]">
                Masih ngantuk? 10 menit aja.
              </h1>
            </div>

            <Link href="/kuis" className="shrink-0">
              <KoaButton variant="primary" className="h-11 rounded-xl px-5">
                Buat kuis baru
              </KoaButton>
            </Link>
          </div>

          {/* Streak Hero Banner (Persis Figma) */}
          <div className="relative overflow-hidden rounded-[22px] bg-[#2D8656] px-6 py-6 text-white shadow-[0_8px_22px_rgba(45,134,86,0.22)]">
            {/* Decorative Koala & Eucalyptus line art */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 836 182"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
            >
              <path
                d="M726 8C744 48 756 88 752 132"
                stroke="#FFFFFF"
                strokeOpacity="0.16"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <ellipse
                cx="724"
                cy="66"
                rx="13"
                ry="20"
                transform="rotate(-24 724 66)"
                stroke="#FFFFFF"
                strokeOpacity="0.18"
                strokeWidth="1.6"
              />
              <g opacity="0.18" transform="translate(465 92)">
                <circle cx="12" cy="18" r="10" stroke="#FFFFFF" strokeWidth="1.8" />
                <circle cx="52" cy="18" r="10" stroke="#FFFFFF" strokeWidth="1.8" />
                <ellipse cx="32" cy="28" rx="20" ry="17" stroke="#FFFFFF" strokeWidth="1.8" />
              </g>
            </svg>

            <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-5">
                <div className="hidden shrink-0 sm:block">
                  {avatarConfig.outfit !== "none" ||
                  avatarConfig.border !== "none" ||
                  avatarConfig.anim !== "diam" ? (
                    <KoalaAvatar
                      outfit={avatarConfig.outfit}
                      border={avatarConfig.border}
                      anim={avatarConfig.anim}
                      size={82}
                      bgClassName="bg-white/15"
                    />
                  ) : (
                    <SleepyHeroKoala />
                  )}
                </div>

                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-koa-honey">
                    STREAK BELAJAR AKTIF
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                    {displayStreakCount} Hari Belajar Beruntun
                  </h2>
                  <p className="mt-1 max-w-md text-[13px] leading-relaxed text-white/88">
                    Dihitung otomatis dari kuis &amp; sesi Pomodoro. Selesaikan
                    1 sesi lagi hari ini.
                  </p>

                  {/* Yellow Progress Bar */}
                  <div className="mt-3.5 h-2 w-full max-w-[320px] overflow-hidden rounded-full bg-black/20">
                    <div
                      className="h-full rounded-full bg-koa-honey transition-all"
                      style={{ width: `${Math.round((achievedDays / 7) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-koa-honey">
                    {achievedDays} dari 7 hari minggu ini
                  </p>
                </div>
              </div>

              <Link href="/pomodoro" className="shrink-0">
                <button
                  type="button"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-koa-honey px-5 text-sm font-extrabold text-koa-wood shadow-sm transition-colors hover:bg-[#F7D768] cursor-pointer"
                >
                  Mulai Pomodoro
                </button>
              </Link>
            </div>
          </div>

          {/* 2-Card Grid (Lanjutkan belajar + Kuis & Flashcard) */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Lanjutkan belajar */}
            <KoaCard className="flex flex-col justify-between p-6">
              <div>
                <h2 className="font-display text-[18px] font-semibold text-koa-text">
                  Materi terbaru
                </h2>
                {materialError ? (
                  <p role="alert" className="mt-3 text-xs text-koa-error-text">
                    {materialError}
                  </p>
                ) : materialLoading ? (
                  <p className="mt-3 text-sm text-koa-muted">Memuat materi...</p>
                ) : featuredMaterial ? (
                  <>
                    <p className="mt-3 text-[15px] font-bold text-koa-text">
                      {featuredMaterial.nama}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-koa-muted">
                      {featuredMaterial.mata_kuliah} · {featuredMaterial.tipe}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-koa-muted">
                    Belum ada materi yang diunggah.
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href="/mata-kuliah"
                  className="inline-flex items-center rounded-full bg-koa-chip px-4 py-1.5 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9]"
                >
                  Lihat materi
                </Link>
                {featuredMaterial && (
                  <button
                    type="button"
                    onClick={handleToggleBookmark}
                    className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      featuredMaterial.bookmarked
                        ? "bg-[#FDF0D5] text-[#6E4815]"
                        : "bg-koa-panel text-koa-muted"
                    }`}
                  >
                    {featuredMaterial.bookmarked ? "★ Bookmark" : "☆ Bookmark"}
                  </button>
                )}
              </div>
            </KoaCard>

            {/* Kuis & Flashcard */}
            <KoaCard className="p-6">
              <h2 className="font-display text-[18px] font-semibold text-koa-text">
                Kuis &amp; Flashcard
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-koa-muted">
                Uji pemahaman materi kuliah dengan kuis pilihan ganda atau kartu
                bolak-balik.
              </p>

              {studyDataError && (
                <p role="alert" className="mt-2 text-xs text-koa-error-text">
                  {studyDataError}
                </p>
              )}
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-bold text-koa-text">
                    {studyDataLoading
                      ? "Memuat kuis..."
                      : featuredQuiz
                        ? `${featuredQuiz.judul} (${featuredQuiz.soal.length} soal) · ${featuredQuiz.mataKuliah}`
                        : "Belum ada kuis."}
                  </span>
                  <Link
                    href="/kuis"
                    className="rounded-full bg-koa-chip px-4 py-1.5 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9]"
                  >
                    Mulai
                  </Link>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-bold text-koa-text">
                    {studyDataLoading
                      ? "Memuat flashcard..."
                      : featuredDeck
                        ? `${featuredDeck.judul} · ${featuredDeck.mataKuliah}`
                        : "Belum ada flashcard."}
                  </span>
                  <Link
                    href="/flashcard"
                    className="rounded-full bg-koa-chip px-4 py-1.5 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9]"
                  >
                    Belajar
                  </Link>
                </div>
              </div>
            </KoaCard>
          </div>

          {/* Jejak belajar minggu ini (7 stiker ekspresi Koala) */}
          <WeeklyStreakCard days={weeklyDays} />

          {/* Modal Tambah Tugas & Jadwal */}
          <KoaModal
            open={modalOpen}
            title="Tambah Tugas & Jadwal"
            subtitle="Catat deadline baru biar nggak kelewat."
            onClose={() => setModalOpen(false)}
          >
            <form onSubmit={handleTambahJadwal} className="space-y-4">
              <KoaInput
                label="Judul tugas / ujian"
                placeholder="Contoh: Laporan Praktikum PAW"
                value={judulBaru}
                onChange={(e) => setJudulBaru(e.target.value)}
                required
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <KoaInput
                  label="Tanggal deadline"
                  type="date"
                  value={tanggalBaru}
                  onChange={(e) => setTanggalBaru(e.target.value)}
                  required
                />
              </div>
              {jadwalError && (
                <p role="alert" className="text-xs font-bold text-koa-error-text">
                  {jadwalError}
                </p>
              )}
              <div>
                <label className="mb-1.5 block text-[13px] font-bold text-koa-text">
                  Kategori
                </label>
                <div className="flex gap-2">
                  {(["Tugas", "UTS", "UAS"] as const).map((kat) => (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriBaru(kat)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        kategoriBaru === kat
                          ? "bg-koa-green text-white"
                          : "bg-koa-panel text-koa-muted hover:text-koa-text"
                      }`}
                    >
                      {kat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </KoaButton>
                <KoaButton type="submit" variant="primary" disabled={savingJadwal}>
                  {savingJadwal ? "Menyimpan..." : "Simpan Jadwal"}
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}
