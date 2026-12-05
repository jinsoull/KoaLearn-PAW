"use client";

import React, { useEffect, useRef, useState } from "react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaBadge } from "@/components/ui/KoaBadge";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  cancelPomodoroSession,
  completePomodoroSession,
  formatWaktu,
  getActivePomodoroSession,
  listLogBelajar,
  pausePomodoroSession,
  resumePomodoroSession,
  startPomodoroSession,
} from "@/lib/logBelajarApi";
import { listMataKuliah } from "@/lib/mataKuliahApi";

type PomodoroMode = "fokus" | "pendek" | "panjang";

// Ambil (atau buat) AudioContext. Browser hanya mengizinkan suara setelah
// pengguna menekan sesuatu, jadi ini dipanggil saat tombol Mulai ditekan.
function siapkanSuara(ref: React.RefObject<AudioContext | null>) {
  try {
    if (!ref.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      ref.current = new Ctx();
    }
    if (ref.current.state === "suspended") void ref.current.resume();
    return ref.current;
  } catch {
    return null;
  }
}

// Bunyi lonceng pendek 4 kali (tanpa file audio).
function bunyiAlarm(ref: React.RefObject<AudioContext | null>) {
  const ctx = siapkanSuara(ref);
  if (!ctx) return;
  const nada = [880, 1175, 880, 1175];
  nada.forEach((freq, i) => {
    const mulai = ctx.currentTime + i * 0.35;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, mulai);
    gain.gain.exponentialRampToValueAtTime(0.35, mulai + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, mulai + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(mulai);
    osc.stop(mulai + 0.32);
  });
}

interface StudyLog {
  id: number;
  mataKuliah: string;
  waktu: string;
  durasiMenit: number;
}

export default function PomodoroPage() {
  const [durations, setDurations] = useState<Record<PomodoroMode, number>>({
    fokus: 25,
    pendek: 5,
    panjang: 15,
  });
  const [mode, setMode] = useState<PomodoroMode>("fokus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  const [matkul, setMatkul] = useState("");
  const [targetFokus, setTargetFokus] = useState("");
  const [logs, setLogs] = useState<StudyLog[]>([]);
  const [activeSession, setActiveSession] = useState<{
    id: number;
    mata_kuliah: string | null;
    durasi_menit: number;
    elapsed_seconds: number;
    status: "running" | "paused" | "completed" | "cancelled";
  } | null>(null);
  const [timerBusy, setTimerBusy] = useState(false);
  const [timerError, setTimerError] = useState("");
  const [logsError, setLogsError] = useState("");
  const [matkulOptions, setMatkulOptions] = useState<string[]>([]);

  // Pop-up "waktu habis" + suara alarm saat timer mencapai 0
  const audioRef = useRef<AudioContext | null>(null);
  const [alarm, setAlarm] = useState<{ mode: PomodoroMode; menit: number } | null>(
    null
  );

  useEffect(() => {
    if (!alarm) return;
    const judulLama = document.title;
    document.title = "Waktu habis! | KoaLearn";
    return () => {
      document.title = judulLama;
    };
  }, [alarm]);

  // Modal Atur Durasi
  const [durasiModalOpen, setDurasiModalOpen] = useState(false);
  const [draftFokus, setDraftFokus] = useState("25");
  const [draftPendek, setDraftPendek] = useState("5");
  const [draftPanjang, setDraftPanjang] = useState("15");

  // Muat daftar mata kuliah terdaftar (untuk saran di kolom mata kuliah)
  useEffect(() => {
    listMataKuliah()
      .then((data) => setMatkulOptions(data.map((m) => m.nama)))
      .catch(() => {});
  }, []);

  // Muat riwayat sesi dari API
  useEffect(() => {
    let active = true;
    listLogBelajar()
      .then((data) => {
        if (active) {
          setLogs(data.map((d) => ({
            id: d.id,
            mataKuliah: d.mata_kuliah || "Tanpa mata kuliah",
            waktu: formatWaktu(d.waktu_selesai),
            durasiMenit: d.durasi_menit,
          })));
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLogsError(error instanceof Error ? error.message : "Riwayat sesi gagal dimuat.");
        }
      });

    getActivePomodoroSession()
      .then(({ session }) => {
        if (!active || !session) return;
        setActiveSession(session);
        setMatkul(session.mata_kuliah ?? "");
        setMode("fokus");
        setDurations((current) => ({ ...current, fokus: session.durasi_menit }));
        setDraftFokus(String(session.durasi_menit));
        setSecondsLeft(
          Math.max(0, session.durasi_menit * 60 - session.elapsed_seconds)
        );
        setRunning(session.status === "running");
      })
      .catch((error: unknown) => {
        if (active) {
          setTimerError(
            error instanceof Error ? error.message : "Sesi Pomodoro gagal dimuat."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((previous) => Math.max(0, previous - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!running || secondsLeft > 0) return;

    // The timer reaching zero is the state transition that stops its interval.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRunning(false);
    if (mode !== "fokus") {
      bunyiAlarm(audioRef);
      setAlarm({ mode, menit: durations[mode] });
      setSecondsLeft(durations[mode] * 60);
      return;
    }

    if (!activeSession) {
      setTimerError("Sesi fokus tidak ditemukan di server. Mulai sesi baru.");
      return;
    }

    setTimerBusy(true);
    completePomodoroSession(activeSession.id)
      .then(({ log }) => {
        setLogs((current) => [
          {
            id: log.id,
            mataKuliah: log.mata_kuliah || "Tanpa mata kuliah",
            waktu: formatWaktu(log.waktu_selesai),
            durasiMenit: log.durasi_menit,
          },
          ...current.filter((item) => item.id !== log.id),
        ]);
        setActiveSession(null);
        setSecondsLeft(durations.fokus * 60);
        bunyiAlarm(audioRef);
        setAlarm({ mode: "fokus", menit: log.durasi_menit });
      })
      .catch((error: unknown) => {
        setTimerError(
          error instanceof Error
            ? `${error.message} Klik "Simpan sesi fokus" untuk mencoba lagi.`
            : 'Sesi Pomodoro gagal disimpan. Klik "Simpan sesi fokus" untuk mencoba lagi.'
        );
      })
      .finally(() => setTimerBusy(false));
  }, [activeSession, durations, mode, running, secondsLeft]);

  async function handleToggleRunning() {
    if (timerBusy) return;
    siapkanSuara(audioRef); // izinkan suara (harus dari klik pengguna)
    setTimerError("");

    if (mode !== "fokus") {
      setRunning((current) => !current);
      return;
    }

    setTimerBusy(true);
    try {
      if (activeSession && secondsLeft === 0) {
        const { log } = await completePomodoroSession(activeSession.id);
        setLogs((current) => [
          {
            id: log.id,
            mataKuliah: log.mata_kuliah || "Tanpa mata kuliah",
            waktu: formatWaktu(log.waktu_selesai),
            durasiMenit: log.durasi_menit,
          },
          ...current.filter((item) => item.id !== log.id),
        ]);
        setActiveSession(null);
        setSecondsLeft(durations.fokus * 60);
      } else if (activeSession && running) {
        const { session } = await pausePomodoroSession(activeSession.id);
        setActiveSession(session);
        setSecondsLeft(
          Math.max(0, session.durasi_menit * 60 - session.elapsed_seconds)
        );
        setRunning(false);
      } else if (activeSession) {
        const { session } = await resumePomodoroSession(activeSession.id);
        setActiveSession(session);
        setSecondsLeft(
          Math.max(0, session.durasi_menit * 60 - session.elapsed_seconds)
        );
        setRunning(true);
      } else {
        const nama = matkul.trim();
        if (
          nama &&
          !matkulOptions.some((n) => n.toLowerCase() === nama.toLowerCase())
        ) {
          setTimerError(
            "Mata kuliah belum terdaftar. Tambahkan dulu di halaman Mata Kuliah."
          );
          return;
        }
        const { session } = await startPomodoroSession({
          mata_kuliah: matkul.trim() || null,
          durasi_menit: durations.fokus,
        });
        setActiveSession(session);
        setRunning(true);
      }
    } catch (error) {
      setTimerError(
        error instanceof Error ? error.message : "Timer Pomodoro gagal diperbarui."
      );
    } finally {
      setTimerBusy(false);
    }
  }

  async function switchMode(next: PomodoroMode) {
    if (next === mode || timerBusy) return;
    setTimerError("");
    if (activeSession) {
      setTimerBusy(true);
      try {
        await cancelPomodoroSession(activeSession.id);
      } catch (error) {
        setTimerError(
          error instanceof Error ? error.message : "Sesi aktif gagal dibatalkan."
        );
        setTimerBusy(false);
        return;
      }
      setTimerBusy(false);
      setActiveSession(null);
    }
    setRunning(false);
    setMode(next);
    setSecondsLeft(durations[next] * 60);
  }

  async function handleReset() {
    if (timerBusy) return;
    setTimerError("");
    if (activeSession) {
      setTimerBusy(true);
      try {
        await cancelPomodoroSession(activeSession.id);
      } catch (error) {
        setTimerError(
          error instanceof Error ? error.message : "Sesi aktif gagal dibatalkan."
        );
        setTimerBusy(false);
        return;
      }
      setTimerBusy(false);
      setActiveSession(null);
    }
    setRunning(false);
    setSecondsLeft(durations[mode] * 60);
  }

  async function handleSaveDurasi(e: React.FormEvent) {
    e.preventDefault();
    if (timerBusy) return;
    setTimerError("");
    const f = Math.max(1, Math.min(90, Number.parseInt(draftFokus, 10) || 25));
    const s = Math.max(1, Math.min(30, Number.parseInt(draftPendek, 10) || 5));
    const l = Math.max(1, Math.min(45, Number.parseInt(draftPanjang, 10) || 15));
    const nextDurations = { fokus: f, pendek: s, panjang: l };
    if (activeSession) {
      setTimerBusy(true);
      try {
        await cancelPomodoroSession(activeSession.id);
      } catch (error) {
        setTimerError(
          error instanceof Error ? error.message : "Sesi aktif gagal dibatalkan."
        );
        setTimerBusy(false);
        return;
      }
      setTimerBusy(false);
      setActiveSession(null);
    }
    setDurations(nextDurations);
    setRunning(false);
    setSecondsLeft(nextDurations[mode] * 60);
    setDurasiModalOpen(false);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const totalMenit = logs.reduce((acc, item) => acc + item.durasiMenit, 0);
  const totalJam = Math.floor(totalMenit / 60);
  const sisaMenit = totalMenit % 60;

  return (
    <KoaAppShell cornerKoala="calm">
      {() => (
        <div className="mx-auto max-w-[1140px] space-y-6">
          <h1 className="font-display text-[28px] font-semibold text-koa-text">
            Pomodoro &amp; Log Belajar
          </h1>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Pomodoro Kepala Koala */}
            <KoaCard className="p-6 sm:p-7 lg:col-span-8">
              {/* Mode Tabs */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {(
                  [
                    { key: "fokus", label: `Fokus · ${durations.fokus}m` },
                    {
                      key: "pendek",
                      label: `Istirahat pendek · ${durations.pendek}m`,
                    },
                    {
                      key: "panjang",
                      label: `Istirahat panjang · ${durations.panjang}m`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    disabled={timerBusy}
                    onClick={() => void switchMode(tab.key)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      mode === tab.key
                        ? "bg-koa-green text-white"
                        : "bg-koa-chip text-koa-green-dark hover:bg-[#CBEED9]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Inputs */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pomodoro-matkul-select"
                    className="mb-1.5 block text-[13px] font-bold text-koa-text"
                  >
                    Mata kuliah (opsional)
                  </label>
                  <select
                    id="pomodoro-matkul-select"
                    value={matkul}
                    disabled={Boolean(activeSession)}
                    onChange={(e) => setMatkul(e.target.value)}
                    className="h-11 w-full rounded-xl border border-koa-border bg-white px-3.5 text-sm text-koa-text focus:border-koa-green-focus focus:outline-none disabled:cursor-not-allowed disabled:bg-koa-canvas/70"
                  >
                    <option value="">Tanpa mata kuliah (Umum)</option>
                    {matkulOptions.map((nama) => (
                      <option key={nama} value={nama}>
                        {nama}
                      </option>
                    ))}
                  </select>
                </div>
                <KoaInput
                  label="Target fokus (opsional)"
                  placeholder="Contoh: Review bab 4"
                  value={targetFokus}
                  onChange={(e) => setTargetFokus(e.target.value)}
                />
              </div>

              {/* Koala-Head Pomodoro Timer */}
              <div className="my-7 flex flex-col items-center">
                <div className="relative flex h-[248px] w-[264px] items-center justify-center">
                  {/* Left Koala Ear */}
                  <div className="absolute top-1 left-2 flex h-[84px] w-[84px] items-center justify-center rounded-full border-[5px] border-koa-green bg-[#DFF2E7]">
                    <div className="h-[46px] w-[46px] rounded-full bg-[#FCEFD4]" />
                  </div>

                  {/* Right Koala Ear + Leaf Pin */}
                  <div className="absolute top-1 right-2 flex h-[84px] w-[84px] items-center justify-center rounded-full border-[5px] border-koa-green bg-[#DFF2E7]">
                    <div className="h-[46px] w-[46px] rounded-full bg-[#FCEFD4]" />
                    <svg
                      width="34"
                      height="34"
                      viewBox="0 0 34 34"
                      fill="none"
                      aria-hidden="true"
                      className="absolute -top-3 -right-1"
                    >
                      <path
                        d="M27 5C15 5 8 12 8 24C20 24 27 17 27 5Z"
                        fill="#1F6A42"
                        stroke="#185535"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M12 20L22 10"
                        stroke="#FFFFFF"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Main Koala Head Dial */}
                  <div className="relative z-10 mt-5 flex h-[212px] w-[212px] flex-col items-center justify-center rounded-full border-[6px] border-koa-green bg-[#DFF2E7] text-center shadow-[0_10px_24px_rgba(46,133,85,0.14)]">
                    <span className="mb-1.5 h-3 w-2.5 rounded-full bg-[#9ECAB0]" />
                    <span className="font-display text-[44px] font-semibold leading-none tracking-tight text-koa-text">
                      {mm}:{ss}
                    </span>
                    <span className="mt-2 max-w-[165px] truncate text-[10px] font-extrabold uppercase tracking-wider text-koa-green-dark">
                      {mode === "fokus"
                        ? `SESI FOKUS · ${(matkul.trim() || "UMUM").toUpperCase()}`
                        : mode === "pendek"
                          ? "ISTIRAHAT PENDEK"
                          : "ISTIRAHAT PANJANG"}
                    </span>
                  </div>
                </div>
                {targetFokus.trim() && (
                  <p className="mt-3 rounded-full bg-koa-panel px-4 py-1.5 text-xs font-bold text-koa-text">
                    Target fokus: {targetFokus.trim()}
                  </p>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <KoaButton
                  variant="primary"
                  disabled={timerBusy}
                  onClick={() => void handleToggleRunning()}
                  className="h-11 rounded-xl px-6"
                >
                  {timerBusy
                    ? "Menyimpan..."
                    : secondsLeft === 0 && activeSession
                      ? "Simpan sesi fokus"
                      : running
                        ? "Jeda fokus"
                        : activeSession
                          ? "Lanjutkan fokus"
                          : mode === "fokus"
                            ? "Mulai fokus"
                            : "Mulai istirahat"}
                </KoaButton>
                <KoaButton
                  variant="outline"
                  disabled={timerBusy}
                  onClick={() => void handleReset()}
                  className="h-11 rounded-xl px-5"
                >
                  Reset
                </KoaButton>
                <button
                  type="button"
                  disabled={timerBusy}
                  onClick={() => setDurasiModalOpen(true)}
                  className="h-11 rounded-full bg-[#FDF0D5] px-5 text-xs font-bold text-[#6F4817] transition-colors hover:bg-[#F9E3B8] cursor-pointer"
                >
                  Atur durasi
                </button>
              </div>
              {timerError && (
                <p role="alert" className="mt-4 text-center text-sm font-semibold text-koa-error-text">
                  {timerError}
                </p>
              )}
            </KoaCard>

            {/* Right: Riwayat Sesi Belajar */}
            <KoaCard className="h-fit p-6 lg:col-span-4">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-koa-text">
                  Riwayat sesi belajar
                </h2>
                <KoaBadge variant="wood" className="bg-[#FDF0D5] text-[#6F4817]">
                  Total: {totalJam}j {sisaMenit}m
                </KoaBadge>
              </div>

              <div className="space-y-4">
                {logsError && (
                  <p role="alert" className="text-sm font-semibold text-koa-error-text">
                    {logsError}
                  </p>
                )}
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-koa-text">
                        {log.mataKuliah}
                      </p>
                      <p className="text-xs font-semibold text-koa-muted">
                        {log.waktu}
                      </p>
                    </div>
                    <KoaBadge variant="green">{log.durasiMenit} menit</KoaBadge>
                  </div>
                ))}
              </div>
            </KoaCard>
          </div>

          {/* Pop-up waktu habis */}
          <KoaModal
            open={alarm !== null}
            title={
              alarm?.mode === "fokus"
                ? "Sesi fokus selesai, kerja bagus!"
                : "Istirahat selesai, koala sudah segar lagi!"
            }
            subtitle={
              alarm?.mode === "fokus"
                ? `${alarm.menit} menit fokusmu sudah masuk ke log belajar.`
                : "Waktunya kembali menimba ilmu."
            }
            onClose={() => setAlarm(null)}
            maxWidthClass="max-w-md"
          >
            <p className="text-sm leading-relaxed text-koa-muted">
              {alarm?.mode === "fokus"
                ? "Regangkan badan, minum dulu, lalu istirahat sebentar. Sedikit-sedikit, asal jalan."
                : "Yuk mulai sesi fokus berikutnya biar streak belajarmu tetap terjaga."}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <KoaButton
                type="button"
                variant="outline"
                onClick={() => setAlarm(null)}
              >
                Nanti dulu
              </KoaButton>
              <KoaButton
                type="button"
                variant="primary"
                onClick={() => {
                  const berikut: PomodoroMode =
                    alarm?.mode === "fokus" ? "pendek" : "fokus";
                  setAlarm(null);
                  void switchMode(berikut);
                }}
              >
                {alarm?.mode === "fokus"
                  ? "Pindah ke istirahat"
                  : "Pindah ke fokus"}
              </KoaButton>
            </div>
          </KoaModal>

          {/* Modal Atur Durasi */}
          <KoaModal
            open={durasiModalOpen}
            title="Atur durasi Pomodoro"
            subtitle="Sesuaikan durasi fokus dan istirahat (dalam menit)."
            onClose={() => setDurasiModalOpen(false)}
            maxWidthClass="max-w-md"
          >
            <form onSubmit={handleSaveDurasi} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <KoaInput
                  label="Fokus (m)"
                  type="number"
                  min={1}
                  max={90}
                  value={draftFokus}
                  onChange={(e) => setDraftFokus(e.target.value)}
                />
                <KoaInput
                  label="Pendek (m)"
                  type="number"
                  min={1}
                  max={30}
                  value={draftPendek}
                  onChange={(e) => setDraftPendek(e.target.value)}
                />
                <KoaInput
                  label="Panjang (m)"
                  type="number"
                  min={1}
                  max={45}
                  value={draftPanjang}
                  onChange={(e) => setDraftPanjang(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={() => setDurasiModalOpen(false)}
                >
                  Batal
                </KoaButton>
                <KoaButton type="submit" variant="primary">
                  Terapkan
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}