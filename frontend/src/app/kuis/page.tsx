"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaBadge } from "@/components/ui/KoaBadge";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  type QuizHistoryItem,
  type QuizSet,
} from "@/lib/studyData";
import {
  createKuisApi,
  deleteKuisApi,
  fetchKuisList,
  submitKuisApi,
  updateKuisApi,
} from "@/lib/studyApi";

type QuizMode = "list" | "play" | "result";

interface DraftQuestion {
  pertanyaan: string;
  optA: string;
  optB: string;
  optC: string;
  optD: string;
  kunci: "A" | "B" | "C" | "D";
}

const createEmptyQuestion = (): DraftQuestion => ({
  pertanyaan: "",
  optA: "",
  optB: "",
  optC: "",
  optD: "",
  kunci: "A",
});

export default function KuisPage() {
  const [quizSets, setQuizSets] = useState<QuizSet[]>([]);
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);
  const [loadingApi, setLoadingApi] = useState(true);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [apiNotice, setApiNotice] = useState("");
  const [savingQuiz, setSavingQuiz] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const [mode, setMode] = useState<QuizMode>("list");
  const [activeQuiz, setActiveQuiz] = useState<QuizSet | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, "A" | "B" | "C" | "D">>(
    {}
  );
  const [lastScore, setLastScore] = useState(0);
  const [review, setReview] = useState<
    {
      soal_id: number;
      jawaban: "A" | "B" | "C" | "D" | null;
      kunci: "A" | "B" | "C" | "D";
      benar: boolean;
    }[]
  >([]);
  const [submitError, setSubmitError] = useState("");
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);

  // Modal Buat / Edit Kuis (mendukung banyak soal)
  const [createOpen, setCreateOpen] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newMatkul, setNewMatkul] = useState("");
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([
    createEmptyQuestion(),
  ]);
  const [formError, setFormError] = useState("");

  // Modal Konfirmasi Hapus Kuis
  const [pendingDeleteQuiz, setPendingDeleteQuiz] = useState<QuizSet | null>(
    null
  );
  const [deletingQuiz, setDeletingQuiz] = useState(false);

  useEffect(() => {
    let active = true;
    fetchKuisList()
      .then((res) => {
        if (!active) return;
        setQuizSets(res.kuis);
        setHistory(res.riwayat);
        setApiAvailable(true);
        setApiNotice("");
      })
      .catch(() => {
        if (!active) return;
        setApiAvailable(false);
        setApiNotice("Server tidak dapat dihubungi, data kuis tidak bisa dimuat. Coba muat ulang halaman.");
      })
      .finally(() => {
        if (active) setLoadingApi(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== "play" || !activeQuiz || exitConfirmOpen || createOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(activeQuiz!.soal.length - 1, i + 1));
      } else {
        const upper = e.key.toUpperCase();
        if (upper === "A" || upper === "B" || upper === "C" || upper === "D") {
          const soal = activeQuiz!.soal[currentIdx];
          if (soal) {
            setAnswers((prev) => ({
              ...prev,
              [soal.id]: upper,
            }));
          }
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, activeQuiz, currentIdx, exitConfirmOpen, createOpen]);

  function startQuiz(quiz: QuizSet) {
    setActiveQuiz(quiz);
    setCurrentIdx(0);
    setAnswers({});
    setReview([]);
    setSubmitError("");
    setMode("play");
  }

  async function finishQuiz() {
    if (!activeQuiz || submittingQuiz) return;
    if (!apiAvailable) {
      setSubmitError("Backend belum aktif. Jawaban tidak dikirim dan tidak akan tersimpan.");
      return;
    }
    setSubmittingQuiz(true);
    try {
      const res = await submitKuisApi(activeQuiz.id, answers);
      setLastScore(res.skor);
      setReview(res.review);
      setQuizSets((prev) =>
        prev.map((q) => (q.id === res.kuis.id ? res.kuis : q))
      );
      setHistory((prev) => [res.riwayat, ...prev]);
      setMode("result");
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Gagal mengirim jawaban kuis."
      );
    } finally {
      setSubmittingQuiz(false);
    }
  }

  function handleBackFromPlay() {
    if (Object.keys(answers).length > 0) {
      setExitConfirmOpen(true);
    } else {
      setMode("list");
    }
  }

  function updateDraftQuestion(
    index: number,
    patch: Partial<DraftQuestion>
  ) {
    setDraftQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  }

  function openCreateModal() {
    setEditingQuizId(null);
    setNewTitle("");
    setNewMatkul("");
    setDraftQuestions([createEmptyQuestion()]);
    setFormError("");
    setCreateOpen(true);
  }

  function openEditModal(quiz: QuizSet) {
    setEditingQuizId(quiz.id);
    setNewTitle(quiz.judul);
    setNewMatkul(quiz.mataKuliah);
    const mapped: DraftQuestion[] =
      quiz.soal.length > 0
        ? quiz.soal.map((q) => {
            const getOpt = (kode: "A" | "B" | "C" | "D") =>
              q.opsi.find((o) => o.kode === kode)?.teks ?? "";
            return {
              pertanyaan: q.pertanyaan,
              optA: getOpt("A"),
              optB: getOpt("B"),
              optC: getOpt("C"),
              optD: getOpt("D"),
              kunci: q.kunci ?? "A",
            };
          })
        : [createEmptyQuestion()];
    setDraftQuestions(mapped);
    setFormError("");
    setCreateOpen(true);
  }

  async function confirmDeleteQuiz() {
    if (!pendingDeleteQuiz || deletingQuiz) return;
    setDeletingQuiz(true);
    try {
      await deleteKuisApi(pendingDeleteQuiz.id);
      setQuizSets((prev) => prev.filter((q) => q.id !== pendingDeleteQuiz.id));
      setPendingDeleteQuiz(null);
    } catch (err) {
      setApiNotice(
        err instanceof Error ? err.message : "Gagal menghapus kuis."
      );
      setPendingDeleteQuiz(null);
    } finally {
      setDeletingQuiz(false);
    }
  }

  async function handleCreateQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError("Judul kuis wajib diisi.");
      return;
    }

    const invalidIdx = draftQuestions.findIndex(
      (q) => !q.pertanyaan.trim() || !q.optA.trim() || !q.optB.trim()
    );
    if (invalidIdx !== -1) {
      setFormError(
        `Soal ${invalidIdx + 1}: pertanyaan serta minimal opsi A dan B wajib diisi.`
      );
      return;
    }

    setSavingQuiz(true);
    setFormError("");
    const payload = {
      mata_kuliah: newMatkul.trim() || "Umum",
      judul: newTitle.trim(),
      soal: draftQuestions.map((q) => ({
        ringkasan: q.pertanyaan.trim().slice(0, 48),
        pertanyaan: q.pertanyaan.trim(),
        opsi: [
          { kode: "A" as const, teks: q.optA.trim() },
          { kode: "B" as const, teks: q.optB.trim() },
          { kode: "C" as const, teks: q.optC.trim() || "Opsi C" },
          { kode: "D" as const, teks: q.optD.trim() || "Opsi D" },
        ],
        kunci: q.kunci,
      })),
    };

    try {
      if (editingQuizId !== null) {
        const res = await updateKuisApi(editingQuizId, payload);
        setQuizSets((prev) =>
          prev.map((q) => (q.id === res.kuis.id ? res.kuis : q))
        );
      } else {
        const res = await createKuisApi(payload);
        setQuizSets((prev) => [res.kuis, ...prev]);
      }
      setEditingQuizId(null);
      setNewTitle("");
      setDraftQuestions([createEmptyQuestion()]);
      setCreateOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan kuis ke server."
      );
    } finally {
      setSavingQuiz(false);
    }
  }

  return (
    <KoaAppShell cornerKoala={mode === "play" ? undefined : "star"}>
      {() => (
        <div className="mx-auto max-w-[1140px]">
          {/* MODE 1: DAFTAR & RIWAYAT KUIS (06 - Kuis) */}
          {mode === "list" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="font-display text-[28px] font-semibold text-koa-text">
                    Kuis pilihan ganda
                  </h1>
                  {loadingApi && (
                    <p className="text-xs font-semibold text-koa-muted">
                      Menyinkronkan data kuis dari server...
                    </p>
                  )}
                  {apiNotice && (
                    <p className="text-xs font-semibold text-koa-wood-tan">
                      {apiNotice}
                    </p>
                  )}
                </div>
                <KoaButton
                  variant="primary"
                  onClick={openCreateModal}
                  className="h-11 rounded-xl px-5"
                >
                  <Plus size={16} />
                  <span>Buat kuis baru</span>
                </KoaButton>
              </div>

              {/* 3-Card Grid Daftar Kuis */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {quizSets.map((quiz) => (
                  <KoaCard key={quiz.id} className="flex flex-col justify-between p-6">
                    <div>
                      <KoaBadge variant="wood" className="bg-[#FDF0D5] text-[#6F4817]">
                        {quiz.mataKuliah}
                      </KoaBadge>
                      <h2 className="mt-4 font-display text-[19px] font-semibold text-koa-text">
                        {quiz.judul}
                      </h2>
                      <p className="mt-1.5 text-xs font-semibold text-koa-muted">
                        {quiz.soal.length} soal ·{" "}
                        {quiz.skorTerbaik !== null
                          ? `Skor terbaik ${quiz.skorTerbaik}`
                          : "Belum dikerjakan"}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2">
                      <KoaButton
                        variant="primary"
                        onClick={() => startQuiz(quiz)}
                        className="h-10 rounded-xl px-4 text-sm"
                      >
                        Mulai kuis
                      </KoaButton>
                      <KoaButton
                        variant="outline"
                        onClick={() => openEditModal(quiz)}
                        className="h-10 rounded-xl px-3.5 text-sm"
                      >
                        Edit
                      </KoaButton>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteQuiz(quiz)}
                        aria-label={`Hapus kuis ${quiz.judul}`}
                        className="ml-auto flex h-10 w-10 items-center justify-center rounded-xl border border-koa-border text-koa-muted transition-colors hover:border-koa-error-text/40 hover:bg-koa-error-bg hover:text-koa-error-text cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </KoaCard>
                ))}
              </div>

              {/* Riwayat Skor Kuis */}
              <KoaCard className="p-6">
                <h2 className="mb-4 font-display text-[18px] font-semibold text-koa-text">
                  Riwayat skor kuis
                </h2>

                <div className="space-y-3">
                  {history.map((item) => {
                    const isHigh = item.skor >= 80;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-3.5 ${
                          isHigh ? "bg-[#E2F4EA]" : "bg-white"
                        }`}
                      >
                        <div>
                          <p className="text-[14px] font-bold text-koa-text">
                            {item.judul}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-koa-muted">
                            {item.mataKuliah} · {item.tanggal}
                          </p>
                        </div>
                        <span
                          className={`font-display text-base font-semibold ${
                            isHigh ? "text-koa-green-dark" : "text-koa-text"
                          }`}
                        >
                          {item.skor} / 100
                        </span>
                      </div>
                    );
                  })}
                </div>
              </KoaCard>
            </div>
          )}

          {/* MODE 2: KERJAKAN KUIS (07 - Kerjakan Kuis) */}
          {mode === "play" && activeQuiz && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBackFromPlay}
                  className="inline-flex items-center gap-1.5 rounded-full bg-koa-chip px-4 py-2 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Kembali</span>
                </button>

                <span className="rounded-full bg-koa-green px-4 py-2 text-xs font-bold text-white">
                  Kuis: {activeQuiz.judul}
                </span>
              </div>

              {(() => {
                const soal = activeQuiz.soal[currentIdx];
                const selected = answers[soal.id];
                const progressPct = Math.round(
                  ((currentIdx + 1) / activeQuiz.soal.length) * 100
                );
                const isLast = currentIdx === activeQuiz.soal.length - 1;

                return (
                  <KoaCard className="p-7 sm:p-8">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-koa-muted">
                      SOAL {currentIdx + 1} DARI {activeQuiz.soal.length}
                    </p>

                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E3EBE4]">
                      <div
                        className="h-full rounded-full bg-koa-green transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <h2 className="mt-6 font-display text-[22px] font-semibold leading-snug text-koa-text">
                      {soal.pertanyaan}
                    </h2>

                    <div className="mt-5 space-y-3">
                      {soal.opsi.map((op) => {
                        const isSelected = selected === op.kode;
                        return (
                          <button
                            key={op.kode}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [soal.id]: op.kode,
                              }))
                            }
                            className={`flex w-full items-center rounded-2xl border px-5 py-4 text-left text-sm transition-all cursor-pointer ${
                              isSelected
                                ? "border-koa-green bg-[#E2F4EA] font-bold text-koa-text"
                                : "border-koa-border bg-white font-semibold text-koa-text hover:border-koa-green/40 hover:bg-koa-canvas/60"
                            }`}
                          >
                            <span>
                              {op.kode}. {op.teks}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-7 flex items-center justify-between">
                      <KoaButton
                        variant="outline"
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                        className="h-11 rounded-xl px-5"
                      >
                        Sebelumnya
                      </KoaButton>

                      {isLast ? (
                        <KoaButton
                          variant="primary"
                          disabled={!selected}
                          isLoading={submittingQuiz}
                          loadingText="Menghitung skor..."
                          onClick={finishQuiz}
                          className="h-11 rounded-xl px-6"
                        >
                          Selesai &amp; Lihat Skor
                        </KoaButton>
                      ) : (
                        <KoaButton
                          variant="primary"
                          onClick={() =>
                            setCurrentIdx((i) =>
                              Math.min(activeQuiz.soal.length - 1, i + 1)
                            )
                          }
                          className="h-11 rounded-xl px-6"
                        >
                          Lanjut
                        </KoaButton>
                      )}
                    </div>

                    {submitError && (
                      <p role="alert" className="mt-3 text-sm font-semibold text-koa-error-text">
                        {submitError}
                      </p>
                    )}
                    <p className="mt-4 text-center text-[11px] font-semibold text-koa-muted">
                      Shortcut keyboard:{" "}
                      <span className="rounded bg-koa-panel px-1.5 py-0.5 font-bold text-koa-text">
                        A–D
                      </span>{" "}
                      pilih jawaban ·{" "}
                      <span className="rounded bg-koa-panel px-1.5 py-0.5 font-bold text-koa-text">
                        ← / →
                      </span>{" "}
                      pindah soal
                    </p>
                  </KoaCard>
                );
              })()}
            </div>
          )}

          {/* MODE 3: HASIL KUIS & REVIEW SOAL (07a - Hasil Kuis) */}
          {mode === "result" && activeQuiz && (
            <div className="space-y-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="font-display text-[28px] font-semibold text-koa-text">
                  Hasil kuis
                </h1>
                <KoaBadge variant="wood" className="bg-[#FDF0D5] px-4 py-2 text-[#6F4817]">
                  {activeQuiz.mataKuliah} · {activeQuiz.judul}
                </KoaBadge>
              </div>

              <KoaCard className="px-6 py-9 text-center">
                <KoaBadge variant="green" className="px-4 py-1.5 text-[11px] uppercase tracking-wide">
                  SKOR OTOMATIS · TERSIMPAN KE RIWAYAT
                </KoaBadge>

                <p className="mt-4 font-display text-5xl font-semibold text-koa-green">
                  {lastScore} / 100
                </p>

                {(() => {
                  const benar = review.filter((item) => item.benar).length;
                  const salah = review.length - benar;
                  return (
                    <p className="mt-2.5 text-sm font-semibold text-koa-muted">
                      {benar} jawaban benar · {salah} jawaban salah · Streak
                      belajar hari ini tercatat ✓
                    </p>
                  );
                })()}

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <KoaButton
                    variant="outline"
                    onClick={() => startQuiz(activeQuiz)}
                    className="h-11 rounded-xl px-5"
                  >
                    Ulangi kuis
                  </KoaButton>
                  <KoaButton
                    variant="primary"
                    onClick={() => setMode("list")}
                    className="h-11 rounded-xl px-5"
                  >
                    Kembali ke daftar kuis
                  </KoaButton>
                </div>
              </KoaCard>

              {/* Review soal */}
              <KoaCard className="p-6">
                <h2 className="mb-4 font-display text-[18px] font-semibold text-koa-text">
                  Review soal
                </h2>

                <div className="space-y-2.5">
                  {activeQuiz.soal.map((q, idx) => {
                    const answerReview = review.find(
                      (item) => item.soal_id === q.id
                    );
                    const userAns = answerReview?.jawaban ?? "-";
                    const isCorrect = answerReview?.benar ?? false;
                    return (
                      <div
                        key={q.id}
                        className={`flex flex-col justify-between gap-1 rounded-2xl border px-4 py-3 text-sm sm:flex-row sm:items-center ${
                          isCorrect
                            ? "border-[#84C9A1] bg-[#E2F4EA]"
                            : "border-[#E99A95] bg-[#FDECEB]"
                        }`}
                      >
                        <span className="font-bold text-koa-text">
                          Soal {idx + 1} · {q.ringkasan}
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            isCorrect
                              ? "text-koa-green-dark"
                              : "text-koa-error-text"
                          }`}
                        >
                          {isCorrect
                            ? `Jawaban kamu: ${userAns} · Benar`
                            : `Jawaban kamu: ${userAns} · Kunci: ${answerReview?.kunci ?? "-"}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </KoaCard>
            </div>
          )}

          {/* Modal Konfirmasi Keluar Kuis */}
          <KoaModal
            open={exitConfirmOpen}
            title="Keluar dari kuis?"
            subtitle="Jawaban yang sudah dipilih pada sesi ini belum disimpan ke riwayat skor."
            onClose={() => setExitConfirmOpen(false)}
            maxWidthClass="max-w-md"
          >
            <div className="flex justify-end gap-2.5 pt-2">
              <KoaButton
                variant="outline"
                onClick={() => setExitConfirmOpen(false)}
              >
                Lanjutkan kuis
              </KoaButton>
              <KoaButton
                variant="danger"
                onClick={() => {
                  setExitConfirmOpen(false);
                  setMode("list");
                }}
              >
                Keluar
              </KoaButton>
            </div>
          </KoaModal>

          {/* Modal Konfirmasi Hapus Kuis */}
          <KoaModal
            open={Boolean(pendingDeleteQuiz)}
            title="Hapus kuis?"
            subtitle="Kuis dan seluruh soalnya akan dihapus permanen dari akunmu."
            onClose={() => setPendingDeleteQuiz(null)}
            maxWidthClass="max-w-md"
          >
            {pendingDeleteQuiz && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#E99A95] bg-[#FDECEB] p-4 text-sm">
                  <p className="font-bold text-koa-text">
                    {pendingDeleteQuiz.judul}
                  </p>
                  <p className="text-xs text-koa-muted">
                    {pendingDeleteQuiz.mataKuliah} ·{" "}
                    {pendingDeleteQuiz.soal.length} soal
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <KoaButton
                    variant="outline"
                    onClick={() => setPendingDeleteQuiz(null)}
                  >
                    Batal
                  </KoaButton>
                  <KoaButton
                    variant="danger"
                    isLoading={deletingQuiz}
                    loadingText="Menghapus..."
                    onClick={confirmDeleteQuiz}
                  >
                    Ya, hapus kuis
                  </KoaButton>
                </div>
              </div>
            )}
          </KoaModal>

          {/* Modal Buat / Edit Kuis */}
          <KoaModal
            open={createOpen}
            title={editingQuizId !== null ? "Edit kuis" : "Buat kuis baru"}
            subtitle={
              editingQuizId !== null
                ? "Perbarui judul, soal, dan pastikan kunci jawaban setiap soal sudah sesuai."
                : "Tambahkan kuis pilihan ganda untuk latihan mandiri."
            }
            onClose={() => {
              setCreateOpen(false);
              setEditingQuizId(null);
              setFormError("");
            }}
          >
            <form onSubmit={handleCreateQuiz} className="space-y-3.5">
              {formError && (
                <div className="rounded-xl bg-koa-error-bg px-3.5 py-2.5 text-xs font-bold text-koa-error-text">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <KoaInput
                  label="Judul kuis"
                  placeholder="Contoh: Relasi & ERD"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
                <KoaInput
                  label="Mata kuliah"
                  placeholder="Contoh: Basis Data"
                  value={newMatkul}
                  onChange={(e) => setNewMatkul(e.target.value)}
                  required
                />
              </div>

              <div className="max-h-[46vh] space-y-4 overflow-y-auto pr-1">
                {draftQuestions.map((q, idx) => (
                  <div
                    key={idx}
                    className="space-y-2.5 rounded-2xl border border-koa-border bg-koa-canvas/60 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-semibold text-koa-green-dark">
                        Soal {idx + 1}
                      </span>
                      {draftQuestions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftQuestions((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-xs font-bold text-koa-error-text hover:underline cursor-pointer"
                        >
                          Hapus soal
                        </button>
                      )}
                    </div>

                    <KoaInput
                      label="Pertanyaan"
                      placeholder={`Tulis pertanyaan soal ${idx + 1}...`}
                      value={q.pertanyaan}
                      onChange={(e) =>
                        updateDraftQuestion(idx, { pertanyaan: e.target.value })
                      }
                      required
                    />

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <KoaInput
                        label="Opsi A"
                        placeholder="Jawaban A"
                        value={q.optA}
                        onChange={(e) =>
                          updateDraftQuestion(idx, { optA: e.target.value })
                        }
                        required
                      />
                      <KoaInput
                        label="Opsi B"
                        placeholder="Jawaban B"
                        value={q.optB}
                        onChange={(e) =>
                          updateDraftQuestion(idx, { optB: e.target.value })
                        }
                        required
                      />
                      <KoaInput
                        label="Opsi C"
                        placeholder="Jawaban C"
                        value={q.optC}
                        onChange={(e) =>
                          updateDraftQuestion(idx, { optC: e.target.value })
                        }
                      />
                      <KoaInput
                        label="Opsi D"
                        placeholder="Jawaban D"
                        value={q.optD}
                        onChange={(e) =>
                          updateDraftQuestion(idx, { optD: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <span className="mb-1.5 block text-[12px] font-bold text-koa-text">
                        Kunci jawaban Soal {idx + 1}
                      </span>
                      <div className="flex gap-2">
                        {(["A", "B", "C", "D"] as const).map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() =>
                              updateDraftQuestion(idx, { kunci: k })
                            }
                            className={`h-8 w-10 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                              q.kunci === k
                                ? "bg-koa-green text-white"
                                : "bg-white text-koa-muted border border-koa-border hover:text-koa-text"
                            }`}
                          >
                            {k}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setDraftQuestions((prev) => [...prev, createEmptyQuestion()])
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-koa-chip px-4 py-2 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
              >
                <Plus size={14} />
                <span>Tambah soal berikutnya ({draftQuestions.length + 1})</span>
              </button>

              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                >
                  Batal
                </KoaButton>
                <KoaButton
                  type="submit"
                  variant="primary"
                  isLoading={savingQuiz}
                  loadingText="Menyimpan..."
                >
                  Simpan kuis
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}