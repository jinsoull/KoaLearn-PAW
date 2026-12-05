"use client";

import React, { useEffect, useState } from "react";
import { Check, Plus, RotateCw, Trash2 } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaBadge } from "@/components/ui/KoaBadge";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  type FlashcardDeck,
} from "@/lib/studyData";
import {
  createFlashcardDeckApi,
  deleteFlashcardDeckApi,
  fetchFlashcardDecks,
  updateFlashcardStatusApi,
} from "@/lib/studyApi";

export default function FlashcardPage() {
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [activeDeckId, setActiveDeckId] = useState<number>(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [savingDeck, setSavingDeck] = useState(false);
  const [markingBusy, setMarkingBusy] = useState(false);
  const [pendingDeleteDeck, setPendingDeleteDeck] =
    useState<FlashcardDeck | null>(null);
  const [deletingDeck, setDeletingDeck] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [apiError, setApiError] = useState("");
  const [loadingApi, setLoadingApi] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  // Modal Buat Set Kartu (mendukung banyak kartu + Import Cepat copy-paste)
  const [modalOpen, setModalOpen] = useState(false);
  const [createTab, setCreateTab] = useState<"manual" | "import">("manual");
  const [deckJudul, setDeckJudul] = useState("");
  const [deckMatkul, setDeckMatkul] = useState("");
  const [draftCards, setDraftCards] = useState<
    { depan: string; belakang: string }[]
  >([{ depan: "", belakang: "" }]);
  const [bulkText, setBulkText] = useState("");

  function parseBulkCards(raw: string): { depan: string; belakang: string }[] {
    return raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.includes("|"))
      .map((line) => {
        const [depan, ...rest] = line.split("|");
        return {
          depan: depan.trim(),
          belakang: rest.join("|").trim(),
        };
      })
      .filter((c) => c.depan.length > 0 && c.belakang.length > 0);
  }

  const parsedBulkCards = parseBulkCards(bulkText);

  useEffect(() => {
    let active = true;
    fetchFlashcardDecks()
      .then((res) => {
        if (!active) return;
        setDecks(res.decks);
        setActiveDeckId(res.decks[0]?.id ?? 0);
        setApiAvailable(true);
        setApiError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setApiAvailable(false);
        setApiError(
          error instanceof Error
            ? error.message
            : "Flashcard gagal dimuat dari server."
        );
      })
      .finally(() => {
        if (active) setLoadingApi(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const activeDeck = decks.find((d) => d.id === activeDeckId) ?? decks[0];
  const activeCard = activeDeck?.kartu[cardIndex] ?? activeDeck?.kartu[0];

  useEffect(() => {
    if (modalOpen || sessionDone || !activeCard) return;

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

      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        markCard(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        markCard(true);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  function selectDeck(deckId: number) {
    setActiveDeckId(deckId);
    setCardIndex(0);
    setFlipped(false);
    setSessionDone(false);
  }

  async function markCard(hafal: boolean) {
    if (markingBusy) return;
    if (!apiAvailable) {
      setApiError("Backend belum tersedia; perubahan kartu tidak disimpan.");
      return;
    }

    if (!activeDeck || !activeCard) return;

    const currentCard = activeCard;
    setMarkingBusy(true);
    try {
      const { deck } = await updateFlashcardStatusApi(
        activeDeck.id,
        currentCard.id,
        hafal
      );
      setDecks((prev) => prev.map((item) => (item.id === deck.id ? deck : item)));
      setApiError("");
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Status kartu gagal disimpan."
      );
      setMarkingBusy(false);
      return;
    }

    setFlipped(false);
    if (cardIndex + 1 >= activeDeck.kartu.length) {
      setSessionDone(true);
    } else {
      setCardIndex((i) => i + 1);
    }
    setMarkingBusy(false);
  }

  async function confirmDeleteDeck() {
    if (!pendingDeleteDeck || deletingDeck) return;
    setDeletingDeck(true);
    try {
      await deleteFlashcardDeckApi(pendingDeleteDeck.id);
      const remaining = decks.filter((d) => d.id !== pendingDeleteDeck.id);
      setDecks(remaining);
      if (activeDeckId === pendingDeleteDeck.id) {
        setActiveDeckId(remaining[0]?.id ?? 0);
        setCardIndex(0);
        setFlipped(false);
        setSessionDone(false);
      }
      setPendingDeleteDeck(null);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Set kartu gagal dihapus."
      );
      setPendingDeleteDeck(null);
    } finally {
      setDeletingDeck(false);
    }
  }

  async function handleCreateDeck(e: React.FormEvent) {
    e.preventDefault();
    if (!apiAvailable) {
      setApiError("Backend belum tersedia; set kartu tidak dapat disimpan.");
      return;
    }

    const validCards =
      createTab === "import"
        ? parsedBulkCards
        : draftCards.filter((c) => c.depan.trim() && c.belakang.trim());
    if (!deckJudul.trim() || validCards.length === 0) return;

    setSavingDeck(true);
    try {
      const res = await createFlashcardDeckApi({
        judul: deckJudul.trim(),
        mata_kuliah: deckMatkul.trim() || "Umum",
        kartu: validCards.map((c) => ({
          depan: c.depan.trim(),
          belakang: c.belakang.trim(),
        })),
      });
      setDecks((prev) => [res.deck, ...prev]);
      setActiveDeckId(res.deck.id);
      setApiError("");
      setCardIndex(0);
      setFlipped(false);
      setSessionDone(false);
      setDeckJudul("");
      setBulkText("");
      setCreateTab("manual");
      setDraftCards([{ depan: "", belakang: "" }]);
      setModalOpen(false);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Set kartu gagal disimpan."
      );
    } finally {
      setSavingDeck(false);
    }
  }

  return (
    <KoaAppShell cornerKoala="wink">
      {() => (
        <div className="mx-auto max-w-[1140px] space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="font-display text-[28px] font-semibold text-koa-text">
              Flashcard
            </h1>
            <KoaButton
              variant="primary"
              onClick={() => setModalOpen(true)}
              className="h-11 rounded-xl px-5"
            >
              <Plus size={16} />
              <span>Buat set kartu</span>
            </KoaButton>
          </div>

          {loadingApi && (
            <p className="text-sm font-semibold text-koa-muted">
              Memuat flashcard...
            </p>
          )}
          {apiError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <p>{apiError}</p>
              {!apiAvailable && (
                <p className="mt-1">
                  Data contoh hanya untuk pratinjau dan tidak akan tersimpan.
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setLoadingApi(true);
                  setApiError("");
                  setReloadKey((key) => key + 1);
                }}
                className="mt-2 font-bold underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {/* 2-Column Layout (Set kartu kamu + Kartu Flashcard) */}
          {decks.length === 0 ? (
            <KoaCard className="p-8 text-center text-sm font-semibold text-koa-muted">
              Belum ada set flashcard. Buat set pertama untuk mulai belajar.
            </KoaCard>
          ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Set kartu kamu */}
            <KoaCard className="h-fit p-5 lg:col-span-4">
              <h2 className="mb-3.5 font-display text-[17px] font-semibold text-koa-text">
                Set kartu kamu
              </h2>

              <div className="space-y-2.5">
                {decks.map((deck) => {
                  const isActive = deck.id === activeDeck?.id;
                  const hafalCount = deck.kartu.filter((c) => c.hafal).length;

                  return (
                    <div
                      key={deck.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 transition-all ${
                        isActive
                          ? "border-koa-green bg-[#E2F4EA]"
                          : "border-transparent bg-white hover:border-koa-border hover:bg-koa-canvas/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectDeck(deck.id)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <p className="truncate text-[14px] font-bold text-koa-text">
                          {deck.judul}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-koa-muted">
                          {deck.mataKuliah} · {hafalCount}/{deck.kartu.length}{" "}
                          hafal
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteDeck(deck)}
                        aria-label={`Hapus set ${deck.judul}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-koa-muted transition-colors hover:bg-koa-error-bg hover:text-koa-error-text cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </KoaCard>

            {/* Right: Kartu Flashcard */}
            <div className="space-y-5 lg:col-span-8">
              {!sessionDone && activeDeck && activeCard ? (
                <>
                  {/* key: kartu baru langsung tampil depan, jawaban tidak bocor saat animasi */}
                  <div key={`${activeDeck.id}-${activeCard.id}`} className="koa-flip">
                    <div className={`koa-flip-inner ${flipped ? "is-flipped" : ""}`}>
                      <KoaCard
                        aria-hidden={flipped}
                        inert={flipped}
                        className="koa-flip-face flex min-h-[380px] flex-col items-center justify-center px-6 py-10 text-center sm:px-12"
                      >
                        <KoaBadge
                          variant="wood"
                          className="bg-[#FDF0D5] text-[#6F4817] px-4 py-1.5 text-[11px] uppercase tracking-wide"
                        >
                          KARTU {cardIndex + 1} / {activeDeck.kartu.length} · SISI DEPAN
                        </KoaBadge>
                        <h2 className="mt-6 max-w-xl break-words font-display text-2xl sm:text-[32px] font-semibold leading-snug text-koa-text">
                          {activeCard.depan}
                        </h2>
                        <p className="mt-4 text-xs font-semibold text-koa-muted">
                          Klik tombol di bawah untuk membalik ke sisi jawaban.
                        </p>
                        <div className="mt-6">
                          <KoaButton
                            variant="brown"
                            onClick={() => setFlipped(true)}
                            className="h-11 rounded-xl bg-[#6B4A37] px-6 text-sm hover:bg-koa-wood"
                          >
                            <span>Balik kartu</span>
                            <RotateCw size={15} />
                          </KoaButton>
                        </div>
                      </KoaCard>
                      <KoaCard
                        aria-hidden={!flipped}
                        inert={!flipped}
                        className="koa-flip-face koa-flip-back flex min-h-[380px] flex-col items-center justify-center px-6 py-10 text-center sm:px-12"
                      >
                        <KoaBadge
                          variant="green"
                          className="px-4 py-1.5 text-[11px] uppercase tracking-wide"
                        >
                          KARTU {cardIndex + 1} / {activeDeck.kartu.length} · SISI BELAKANG (JAWABAN)
                        </KoaBadge>
                        <h2 className="mt-6 max-w-xl break-words font-display text-xl sm:text-2xl font-semibold leading-snug text-koa-text">
                          {activeCard.belakang}
                        </h2>
                        <p className="mt-4 text-xs font-semibold text-koa-muted">
                          Tandai di bawah apakah kamu sudah hafal konsep ini.
                        </p>
                        <div className="mt-6">
                          <KoaButton
                            variant="brown"
                            onClick={() => setFlipped(false)}
                            className="h-11 rounded-xl bg-[#6B4A37] px-6 text-sm hover:bg-koa-wood"
                          >
                            <span>Lihat pertanyaan</span>
                            <RotateCw size={15} />
                          </KoaButton>
                        </div>
                      </KoaCard>
                    </div>
                  </div>

                  {/* Action Buttons: Belum hafal & Sudah hafal */}
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => markCard(false)}
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E99A95] bg-[#FDECEB] px-5 text-sm font-bold text-[#C9433B] transition-colors hover:bg-[#FADAD7] cursor-pointer"
                    >
                      Belum hafal
                    </button>
                    <KoaButton
                      variant="primary"
                      onClick={() => markCard(true)}
                      className="h-11 rounded-xl px-6 text-sm"
                    >
                      <span>Sudah hafal</span>
                      <Check size={16} />
                    </KoaButton>
                  </div>

                  <p className="text-center text-[11px] font-semibold text-koa-muted">
                    Shortcut keyboard:{" "}
                    <span className="rounded bg-koa-panel px-1.5 py-0.5 font-bold text-koa-text">
                      Spasi
                    </span>{" "}
                    balik kartu ·{" "}
                    <span className="rounded bg-koa-panel px-1.5 py-0.5 font-bold text-koa-text">
                      ←
                    </span>{" "}
                    Belum hafal ·{" "}
                    <span className="rounded bg-koa-panel px-1.5 py-0.5 font-bold text-koa-text">
                      →
                    </span>{" "}
                    Sudah hafal
                  </p>
                </>
              ) : (
                /* Sesi Selesai Card (08c - Flashcard Sesi Selesai) */
                <KoaCard className="flex min-h-[380px] flex-col items-center justify-center px-6 py-10 text-center">
                  <KoaBadge variant="green" className="px-4 py-1.5 text-xs">
                    SESI FLASHCARD SELESAI
                  </KoaBadge>
                  <h2 className="mt-4 font-display text-3xl font-semibold text-koa-text">
                    Semua kartu sudah diulas!
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-koa-muted">
                    Kamu sudah hafal{" "}
                    <strong className="text-koa-green-dark">
                      {activeDeck?.kartu.filter((c) => c.hafal).length} dari{" "}
                      {activeDeck?.kartu.length} kartu
                    </strong>{" "}
                    pada set <strong>{activeDeck?.judul}</strong>.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <KoaButton
                      variant="primary"
                      onClick={() => {
                        setCardIndex(0);
                        setFlipped(false);
                        setSessionDone(false);
                      }}
                      className="h-11 rounded-xl px-5"
                    >
                      Ulangi set kartu
                    </KoaButton>
                  </div>
                </KoaCard>
              )}
            </div>
          </div>
          )}

          {/* Modal Konfirmasi Hapus Set Kartu */}
          <KoaModal
            open={Boolean(pendingDeleteDeck)}
            title="Hapus set flashcard?"
            subtitle="Semua kartu di dalam set ini akan dihapus permanen."
            onClose={() => setPendingDeleteDeck(null)}
            maxWidthClass="max-w-md"
          >
            {pendingDeleteDeck && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#E99A95] bg-[#FDECEB] p-4 text-sm">
                  <p className="font-bold text-koa-text">
                    {pendingDeleteDeck.judul}
                  </p>
                  <p className="text-xs text-koa-muted">
                    {pendingDeleteDeck.mataKuliah} ·{" "}
                    {pendingDeleteDeck.kartu.length} kartu
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <KoaButton
                    variant="outline"
                    onClick={() => setPendingDeleteDeck(null)}
                  >
                    Batal
                  </KoaButton>
                  <KoaButton
                    variant="danger"
                    isLoading={deletingDeck}
                    loadingText="Menghapus..."
                    onClick={confirmDeleteDeck}
                  >
                    Ya, hapus set
                  </KoaButton>
                </div>
              </div>
            )}
          </KoaModal>

          {/* Modal Buat Set Kartu */}
          <KoaModal
            open={modalOpen}
            title="Buat kartu flashcard"
            subtitle="Tambahkan set kartu baru untuk latihan hafalan bolak-balik."
            onClose={() => setModalOpen(false)}
          >
            <form onSubmit={handleCreateDeck} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <KoaInput
                  label="Nama set kartu"
                  placeholder="Contoh: Istilah SQL"
                  value={deckJudul}
                  onChange={(e) => setDeckJudul(e.target.value)}
                  required
                />
                <KoaInput
                  label="Mata kuliah"
                  placeholder="Contoh: Basis Data"
                  value={deckMatkul}
                  onChange={(e) => setDeckMatkul(e.target.value)}
                  required
                />
              </div>

              {/* Mode Tab: Input Manual vs Import Cepat Copy-Paste */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCreateTab("manual")}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    createTab === "manual"
                      ? "bg-koa-green text-white"
                      : "bg-koa-panel text-koa-muted hover:text-koa-text"
                  }`}
                >
                  Input Manual
                </button>
                <button
                  type="button"
                  onClick={() => setCreateTab("import")}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    createTab === "import"
                      ? "bg-koa-green text-white"
                      : "bg-koa-chip text-koa-green-dark hover:bg-[#CBEED9]"
                  }`}
                >
                  Import Cepat (Copy-Paste)
                </button>
              </div>

              {createTab === "manual" ? (
                <>
                  <div className="max-h-[42vh] space-y-3 overflow-y-auto pr-1">
                    {draftCards.map((card, idx) => (
                      <div
                        key={idx}
                        className="space-y-2.5 rounded-2xl border border-koa-border bg-koa-canvas/60 p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xs font-semibold text-koa-green-dark">
                            Kartu {idx + 1}
                          </span>
                          {draftCards.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftCards((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="text-xs font-bold text-koa-error-text hover:underline cursor-pointer"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                        <KoaInput
                          label="Sisi depan (Pertanyaan / Istilah)"
                          placeholder="Apa fungsi PRIMARY KEY?"
                          value={card.depan}
                          onChange={(e) =>
                            setDraftCards((prev) =>
                              prev.map((c, i) =>
                                i === idx ? { ...c, depan: e.target.value } : c
                              )
                            )
                          }
                          required
                        />
                        <KoaInput
                          label="Sisi belakang (Jawaban / Penjelasan)"
                          placeholder="Mengidentifikasi setiap baris data secara unik..."
                          value={card.belakang}
                          onChange={(e) =>
                            setDraftCards((prev) =>
                              prev.map((c, i) =>
                                i === idx
                                  ? { ...c, belakang: e.target.value }
                                  : c
                              )
                            )
                          }
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDraftCards((prev) => [
                        ...prev,
                        { depan: "", belakang: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-koa-chip px-4 py-2 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>
                      Tambah kartu berikutnya ({draftCards.length + 1})
                    </span>
                  </button>
                </>
              ) : (
                <div className="space-y-2.5">
                  <label className="block text-[13px] font-bold text-koa-text">
                    Tempel daftar kartu (1 baris = 1 kartu, format{" "}
                    <code className="rounded bg-koa-panel px-1.5 py-0.5 text-xs">
                      Istilah | Jawaban
                    </code>
                    )
                  </label>
                  <textarea
                    rows={6}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder={
                      "1NF | Setiap kolom hanya berisi nilai atomik\n2NF | Tidak ada ketergantungan parsial terhadap primary key\n3NF | Tidak ada ketergantungan transitif antar atribut non-kunci"
                    }
                    className="w-full rounded-2xl border border-koa-border bg-white p-3.5 text-sm text-koa-text placeholder:text-koa-muted/70 focus:border-koa-green-focus focus:outline-none"
                    required
                  />
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span
                      className={
                        parsedBulkCards.length > 0
                          ? "text-koa-green-dark"
                          : "text-koa-muted"
                      }
                    >
                      {parsedBulkCards.length > 0
                        ? `✓ ${parsedBulkCards.length} kartu siap diimpor ke MySQL`
                        : "Pisahkan pertanyaan dan jawaban dengan tanda |"}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </KoaButton>
                <KoaButton
                  type="submit"
                  variant="primary"
                  isLoading={savingDeck}
                  loadingText="Menyimpan..."
                >
                  Simpan set kartu
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}