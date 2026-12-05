"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  createTugas,
  deleteTugas,
  listTugas,
  updateTugas,
} from "@/lib/tugasApi";

interface CalendarEvent {
  id: number;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  kategori: "Tugas" | "UTS" | "UAS";
  selesai: boolean;
}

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

function dateInputValue(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function formatDateID(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${pad2(d)} ${BULAN_ID[m - 1].slice(0, 3)} ${y}`;
}

export default function KalenderPage() {
  const [year, setYear] = useState(2000);
  const [month, setMonth] = useState(0);
  const [selectedDay, setSelectedDay] = useState(1);
  const [today, setToday] = useState<string | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [busyEventId, setBusyEventId] = useState<number | null>(null);
  const [pendingDeleteEvent, setPendingDeleteEvent] =
    useState<CalendarEvent | null>(null);

  useEffect(() => {
    const now = new Date();
    // Resolve the browser-local date after hydration to keep server markup stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setSelectedDay(now.getDate());
    setToday(dateInputValue(now));
  }, []);

  const loadEvents = useCallback(() => {
    void listTugas()
      .then((data) => {
        setEvents(data);
        setEventsError("");
      })
      .catch((error: unknown) => {
        setEventsError(
          error instanceof Error ? error.message : "Gagal memuat agenda."
        );
      })
      .finally(() => setEventsLoading(false));
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  // Modal Tambah Tugas / Ujian (dengan date picker)
  const [modalOpen, setModalOpen] = useState(false);
  const [judulBaru, setJudulBaru] = useState("");
  const [tanggalBaru, setTanggalBaru] = useState("");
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
    const now = new Date();
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setSelectedDay(now.getDate());
    setToday(dateInputValue(now));
  }

  function hasEventOn(day: number) {
    const key = `${year}-${pad2(month + 1)}-${pad2(day)}`;
    return events.some((e) => e.tanggal === key);
  }

  async function handleTambahEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!judulBaru.trim() || !tanggalBaru) return;
    try {
      const baru = await createTugas({
        judul: judulBaru.trim(),
        tanggal: tanggalBaru,
        kategori: kategoriBaru,
      });
      setEvents((prev) => [baru, ...prev]);
      setSaveError("");
      setJudulBaru("");
      setModalOpen(false);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Gagal menyimpan agenda."
      );
    }
  }

  async function handleToggleSelesai(ev: CalendarEvent) {
    if (busyEventId !== null) return;
    setBusyEventId(ev.id);
    setEventsError("");
    try {
      const updated = await updateTugas(ev.id, { selesai: !ev.selesai });
      setEvents((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setEventsError(
        err instanceof Error ? err.message : "Status tugas gagal diperbarui."
      );
    } finally {
      setBusyEventId(null);
    }
  }

  async function confirmDeleteEvent() {
    if (!pendingDeleteEvent || busyEventId !== null) return;
    setBusyEventId(pendingDeleteEvent.id);
    setEventsError("");
    try {
      await deleteTugas(pendingDeleteEvent.id);
      setEvents((prev) =>
        prev.filter((item) => item.id !== pendingDeleteEvent.id)
      );
      setPendingDeleteEvent(null);
    } catch (err) {
      setEventsError(
        err instanceof Error ? err.message : "Tugas gagal dihapus."
      );
      setPendingDeleteEvent(null);
    } finally {
      setBusyEventId(null);
    }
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

  if (!today) {
    return (
      <KoaAppShell cornerKoala="calm">
        {() => (
          <p className="py-12 text-center text-sm font-semibold text-koa-muted">
            Memuat kalender...
          </p>
        )}
      </KoaAppShell>
    );
  }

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
                  const [todayYear, todayMonth, todayDay] = today
                    .split("-")
                    .map(Number);
                  const isToday =
                    year === todayYear &&
                    month + 1 === todayMonth &&
                    day === todayDay;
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
                {eventsError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    <p>{eventsError}</p>
                    <button
                      type="button"
                    onClick={() => {
                      setEventsLoading(true);
                      setEventsError("");
                      loadEvents();
                    }}
                      className="mt-2 font-bold underline"
                    >
                      Coba lagi
                    </button>
                  </div>
                )}
                {eventsLoading && (
                  <p className="text-sm text-koa-muted">Memuat agenda...</p>
                )}
                {(() => {
                  const dayEvents = events.filter(
                    (event) =>
                      event.tanggal ===
                      `${year}-${pad2(month + 1)}-${pad2(selectedDay)}`
                  );

                  if (!eventsLoading && !eventsError && dayEvents.length === 0) {
                    return (
                      <p className="text-sm text-koa-muted">
                        Tidak ada agenda pada tanggal ini.
                      </p>
                    );
                  }

                  return dayEvents.map((ev) => {
                    const pillStyle = ev.selesai
                      ? "bg-koa-panel text-koa-muted"
                      : ev.kategori === "Tugas"
                        ? "bg-[#DCF3E6] text-koa-green-dark"
                        : ev.kategori === "UTS"
                          ? "bg-[#FDF0D5] text-[#8E611B]"
                          : "bg-[#FCE4E2] text-[#B83B35]";

                    return (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-koa-border px-3.5 py-3"
                      >
                        <button
                          type="button"
                          disabled={busyEventId !== null}
                          onClick={() => void handleToggleSelesai(ev)}
                          aria-label={`Tandai ${ev.judul} ${ev.selesai ? "belum selesai" : "selesai"}`}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2
                            size={18}
                            className={`shrink-0 transition-colors ${
                              ev.selesai ? "text-koa-green" : "text-koa-border"
                            }`}
                          />
                          <div className="min-w-0">
                            <p
                              className={`truncate text-sm font-bold ${
                                ev.selesai
                                  ? "text-koa-muted line-through"
                                  : "text-koa-text"
                              }`}
                            >
                              {ev.judul}
                            </p>
                            <p className="text-xs font-semibold text-koa-muted">
                              {ev.selesai ? "Selesai · " : ""}
                              {ev.kategori} · {formatDateID(ev.tanggal)}
                            </p>
                          </div>
                        </button>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${pillStyle}`}
                          >
                            {ev.kategori}
                          </span>
                          <button
                            type="button"
                            disabled={busyEventId !== null}
                            onClick={() => setPendingDeleteEvent(ev)}
                            aria-label={`Hapus ${ev.judul}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-koa-muted transition-colors hover:bg-koa-error-bg hover:text-koa-error-text cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              <KoaButton
                variant="primary"
                fullWidth
                onClick={() => {
                  setTanggalBaru(
                    `${year}-${pad2(month + 1)}-${pad2(selectedDay)}`
                  );
                  setSaveError("");
                  setModalOpen(true);
                }}
                className="mt-4 h-11 rounded-xl"
              >
                <Plus size={16} />
                <span>Tambah tugas / ujian</span>
              </KoaButton>
            </KoaCard>
          </div>

          {/* Modal Konfirmasi Hapus Tugas */}
          <KoaModal
            open={Boolean(pendingDeleteEvent)}
            title="Hapus tugas / ujian?"
            subtitle="Agenda ini akan dihapus permanen dari kalender."
            onClose={() => setPendingDeleteEvent(null)}
            maxWidthClass="max-w-md"
          >
            {pendingDeleteEvent && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#E99A95] bg-[#FDECEB] p-4 text-sm">
                  <p className="font-bold text-koa-text">
                    {pendingDeleteEvent.judul}
                  </p>
                  <p className="text-xs text-koa-muted">
                    {pendingDeleteEvent.kategori} ·{" "}
                    {formatDateID(pendingDeleteEvent.tanggal)}
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <KoaButton
                    variant="outline"
                    onClick={() => setPendingDeleteEvent(null)}
                  >
                    Batal
                  </KoaButton>
                  <KoaButton
                    variant="danger"
                    isLoading={busyEventId === pendingDeleteEvent.id}
                    loadingText="Menghapus..."
                    onClick={() => void confirmDeleteEvent()}
                  >
                    Ya, hapus
                  </KoaButton>
                </div>
              </div>
            )}
          </KoaModal>

          {/* Modal Tambah Tugas / Ujian */}
          <KoaModal
            open={modalOpen}
            title="Tambah tugas / ujian"
            subtitle="Pilih tanggal deadline lewat kalender supaya bebas typo."
            onClose={() => {
              setSaveError("");
              setModalOpen(false);
            }}
          >
            <form onSubmit={handleTambahEvent} className="space-y-4">
              {saveError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {saveError}
                </p>
              )}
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