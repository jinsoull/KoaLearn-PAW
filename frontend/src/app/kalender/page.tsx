"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";

interface CalendarEvent {
  id: number;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  kategori: "Tugas" | "UTS" | "UAS";
}

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 1,
    judul: "Laporan praktikum PAW",
    tanggal: "2026-11-29",
    kategori: "Tugas",
  },
  {
    id: 2,
    judul: "UTS Basis Data Lanjut",
    tanggal: "2026-11-19",
    kategori: "UTS",
  },
  {
    id: 3,
    judul: "UAS Pemrograman Web",
    tanggal: "2026-11-12",
    kategori: "UAS",
  },
];

const BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const HARI_LABEL = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function formatDateID(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${pad2(d)} ${BULAN_ID[m - 1].slice(0, 3)} ${y}`;
}

export default function KalenderPage() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(10); // November (0-indexed)
  const [selectedDay, setSelectedDay] = useState(19);
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);

  // Modal Tambah Tugas / Ujian (dengan date picker)
  const [modalOpen, setModalOpen] = useState(false);
  const [judulBaru, setJudulBaru] = useState("");
  const [tanggalBaru, setTanggalBaru] = useState("2026-11-29");
  const [kategoriBaru, setKategoriBaru] =
    useState<CalendarEvent["kategori"]>("Tugas");

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Senin = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
    setSelectedDay(1);
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
    setSelectedDay(1);
  }

  function goToday() {
    setYear(2026);
    setMonth(10);
    setSelectedDay(28);
  }

  function hasEventOn(day: number) {
    const key = `${year}-${pad2(month + 1)}-${pad2(day)}`;
    return events.some((e) => e.tanggal === key);
  }

  function handleTambahEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!judulBaru.trim() || !tanggalBaru) return;
    setEvents((prev) => [
      {
        id: Date.now(),
        judul: judulBaru.trim(),
        tanggal: tanggalBaru,
        kategori: kategoriBaru,
      },
      ...prev,
    ]);
    setJudulBaru("");
    setModalOpen(false);
  }

  const selectedDateHeading = new Date(
    year,
    month,
    selectedDay
  ).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <KoaAppShell cornerKoala="calm">
      {() => (
        <div className="mx-auto max-w-[1140px] space-y-6">
          {/* Header Bulan + Navigasi */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="font-display text-[28px] font-semibold text-koa-text">
              {BULAN_ID[month]} {year}
            </h1>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevMonth}
                className="rounded-full bg-koa-chip px-4 py-2 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={goToday}
                className="rounded-full bg-koa-green px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-koa-green-dark cursor-pointer"
              >
                Hari ini
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="rounded-full bg-koa-chip px-4 py-2 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          </div>

          {/* 2-Column Layout: Grid Kalender + Daftar Agenda */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Calendar Grid */}
            <div className="lg:col-span-8">
              <div className="mb-2 grid grid-cols-7 gap-1 text-center sm:gap-2">
                {HARI_LABEL.map((h) => (
                  <span
                    key={h}
                    className="text-xs font-bold text-koa-muted"
                  >
                    {h}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {cells.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="h-12 sm:h-16" />;
                  }
                  const isToday = year === 2026 && month === 10 && day === 28;
                  const isSelected = day === selectedDay;
                  const hasDot = hasEventOn(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`flex h-12 flex-col items-center justify-center rounded-xl sm:h-16 sm:rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                        isToday
                          ? "bg-koa-green text-white shadow-sm"
                          : isSelected
                            ? "border-[1.8px] border-[#B87B3B] bg-white text-koa-text"
                            : "bg-white text-koa-text hover:bg-koa-panel"
                      }`}
                    >
                      <span>{day}</span>
                      {hasDot && (
                        <span
                          className={`mt-1 h-1.5 w-1.5 rounded-full ${
                            isToday ? "bg-koa-honey" : "bg-[#B87B3B]"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Panel: Selected Day & Tugas */}
            <KoaCard className="h-fit p-5 lg:col-span-4">
              <h2 className="font-display text-lg font-semibold capitalize text-koa-text">
                {selectedDateHeading}
              </h2>

              <div className="mt-4 space-y-2.5">
                {events.map((ev) => {
                  const pillStyle =
                    ev.kategori === "Tugas"
                      ? "bg-[#DCF3E6] text-koa-green-dark"
                      : ev.kategori === "UTS"
                        ? "bg-[#FDF0D5] text-[#8E611B]"
                        : "bg-[#FCE4E2] text-[#B83B35]";

                  return (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-koa-border px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-koa-text">
                          {ev.judul}
                        </p>
                        <p className="text-xs font-semibold text-koa-muted">
                          {ev.kategori} · {formatDateID(ev.tanggal)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${pillStyle}`}
                      >
                        {ev.kategori}
                      </span>
                    </div>
                  );
                })}
              </div>

              <KoaButton
                variant="primary"
                fullWidth
                onClick={() => {
                  setTanggalBaru(
                    `${year}-${pad2(month + 1)}-${pad2(selectedDay)}`
                  );
                  setModalOpen(true);
                }}
                className="mt-4 h-11 rounded-xl"
              >
                <Plus size={16} />
                <span>Tambah tugas / ujian</span>
              </KoaButton>
            </KoaCard>
          </div>

          {/* Modal Tambah Tugas / Ujian */}
          <KoaModal
            open={modalOpen}
            title="Tambah tugas / ujian"
            subtitle="Pilih tanggal deadline lewat kalender supaya bebas typo."
            onClose={() => setModalOpen(false)}
          >
            <form onSubmit={handleTambahEvent} className="space-y-4">
              <KoaInput
                label="Judul tugas atau ujian"
                placeholder="Contoh: Presentasi Project Akhir PAW"
                value={judulBaru}
                onChange={(e) => setJudulBaru(e.target.value)}
                required
              />
              <KoaInput
                label="Tanggal deadline"
                type="date"
                value={tanggalBaru}
                onChange={(e) => setTanggalBaru(e.target.value)}
                required
              />
              <div>
                <span className="mb-1.5 block text-[13px] font-bold text-koa-text">
                  Kategori
                </span>
                <div className="flex gap-2">
                  {(["Tugas", "UTS", "UAS"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKategoriBaru(k)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                        kategoriBaru === k
                          ? "bg-koa-green text-white"
                          : "bg-koa-panel text-koa-muted"
                      }`}
                    >
                      {k}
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
                <KoaButton type="submit" variant="primary">
                  Simpan agenda
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}
