"use client";

import React, { useEffect, useState } from "react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaBadge } from "@/components/ui/KoaBadge";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  createLogBelajar,
  formatWaktu,
  listLogBelajar,
} from "@/lib/logBelajarApi";

type PomodoroMode = "fokus" | "pendek" | "panjang";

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
  const [targetFokus, setTargetFokus] = useState("Review Bab 4 Normalisasi");
  const [logs, setLogs] = useState<StudyLog[]>([]);
  const [selesaiFokus, setSelesaiFokus] = useState(0);

  // Modal Atur Durasi
  const [durasiModalOpen, setDurasiModalOpen] = useState(false);
  const [draftFokus, setDraftFokus] = useState("25");
  const [draftPendek, setDraftPendek] = useState("5");
  const [draftPanjang, setDraftPanjang] = useState("15");

  // Muat riwayat sesi dari API
  useEffect(() => {
    listLogBelajar()
      .then((data) =>
        setLogs(
          data.map((d) => ({
            id: d.id,
            mataKuliah: d.mata_kuliah || "Tanpa mata kuliah",
            waktu: formatWaktu(d.waktu_selesai),
            durasiMenit: d.durasi_menit,
          }))
        )
      )
      .catch(() => {});
  }, []);

  // Simpan satu sesi fokus ke API setiap kali timer fokus selesai
  useEffect(() => {
    if (selesaiFokus === 0) return;
    createLogBelajar({
      mata_kuliah: matkul.trim() || null,
      durasi_menit: durations.fokus,
    })
      .then((d) =>
        setLogs((l) => [
          {
            id: d.id,
            mataKuliah: d.mata_kuliah || "Tanpa mata kuliah",
            waktu: formatWaktu(d.waktu_selesai),
            durasiMenit: d.durasi_menit,
          },
          ...l,
        ])
      )
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selesaiFokus]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === "fokus") {
            setSelesaiFokus((n) => n + 1);
          }
          return durations[mode] * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, mode, durations]);

  function switchMode(next: PomodoroMode) {
    setRunning(false);
    setMode(next);
    setSecondsLeft(durations[next] * 60);
  }

  function handleReset() {
    setRunning(false);
    setSecondsLeft(durations[mode] * 60);
  }

  function handleSaveDurasi(e: React.FormEvent) {
    e.preventDefault();
    const f = Math.max(1, Math.min(90, Number(draftFokus) || 25));
    const s = Math.max(1, Math.min(30, Number(draftPendek) || 5));
    const l = Math.max(1, Math.min(45, Number(draftPanjang) || 15));
    const nextDurations = { fokus: f, pendek: s, panjang: l };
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
                    onClick={() => switchMode(tab.key)}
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
                <KoaInput
                  label="Mata kuliah (opsional)"
                  placeholder="Basis Data Lanjut"
                  value={matkul}
                  onChange={(e) => setMatkul(e.target.value)}
                />
                <KoaInput
                  label="Target fokus (opsional)"
                  placeholder="Review Bab 4 Normalisasi"
                  value={targetFokus}
                  onChange={(e) => setTargetFokus(e.target.value)}
                />
              </div>

              {/* Koala-Head Pomodoro Timer */}
              <div className="my-7 flex justify-center">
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
                        ? `SESI FOKUS · ${(matkul.trim() || "BASIS DATA").toUpperCase()}`
                        : mode === "pendek"
                          ? "ISTIRAHAT PENDEK"
                          : "ISTIRAHAT PANJANG"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <KoaButton
                  variant="primary"
                  onClick={() => setRunning((r) => !r)}
                  className="h-11 rounded-xl px-6"
                >
                  {running ? "Jeda fokus" : "Mulai fokus"}
                </KoaButton>
                <KoaButton
                  variant="outline"
                  onClick={handleReset}
                  className="h-11 rounded-xl px-5"
                >
                  Reset
                </KoaButton>
                <button
                  type="button"
                  onClick={() => setDurasiModalOpen(true)}
                  className="h-11 rounded-full bg-[#FDF0D5] px-5 text-xs font-bold text-[#6F4817] transition-colors hover:bg-[#F9E3B8] cursor-pointer"
                >
                  Atur durasi
                </button>
              </div>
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