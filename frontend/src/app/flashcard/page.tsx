"use client";

import React, { useState } from "react";
import { Check, Plus, RotateCw } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaBadge } from "@/components/ui/KoaBadge";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  INITIAL_FLASHCARD_DECKS,
  type FlashcardDeck,
} from "@/lib/studyData";

export default function FlashcardPage() {
  const [decks, setDecks] = useState<FlashcardDeck[]>(INITIAL_FLASHCARD_DECKS);
  const [activeDeckId, setActiveDeckId] = useState<number>(
    INITIAL_FLASHCARD_DECKS[0].id
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);

  // Modal Buat Set Kartu
  const [modalOpen, setModalOpen] = useState(false);
  const [deckJudul, setDeckJudul] = useState("");
  const [deckMatkul, setDeckMatkul] = useState("Basis Data");
  const [kartuDepan, setKartuDepan] = useState("");
  const [kartuBelakang, setKartuBelakang] = useState("");

  const activeDeck = decks.find((d) => d.id === activeDeckId) ?? decks[0];
  const activeCard = activeDeck.kartu[cardIndex] ?? activeDeck.kartu[0];

  function selectDeck(deckId: number) {
    setActiveDeckId(deckId);
    setCardIndex(0);
    setFlipped(false);
    setSessionDone(false);
  }

  function markCard(hafal: boolean) {
    setDecks((prev) =>
      prev.map((d) => {
        if (d.id !== activeDeck.id) return d;
        return {
          ...d,
          kartu: d.kartu.map((c, idx) =>
            idx === cardIndex ? { ...c, hafal } : c
          ),
        };
      })
    );

    setFlipped(false);
    if (cardIndex + 1 >= activeDeck.kartu.length) {
      setSessionDone(true);
    } else {
      setCardIndex((i) => i + 1);
    }
  }

  function handleCreateDeck(e: React.FormEvent) {
    e.preventDefault();
    if (!deckJudul.trim() || !kartuDepan.trim() || !kartuBelakang.trim()) return;

    const newDeck: FlashcardDeck = {
      id: Date.now(),
      judul: deckJudul.trim(),
      mataKuliah: deckMatkul.trim() || "Umum",
      kartu: [
        {
          id: Date.now() + 1,
          depan: kartuDepan.trim(),
          belakang: kartuBelakang.trim(),
          hafal: false,
        },
      ],
    };

    setDecks((prev) => [newDeck, ...prev]);
    setActiveDeckId(newDeck.id);
    setCardIndex(0);
    setFlipped(false);
    setSessionDone(false);
    setDeckJudul("");
    setKartuDepan("");
    setKartuBelakang("");
    setModalOpen(false);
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

          {/* 2-Column Layout (Set kartu kamu + Kartu Flashcard) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Set kartu kamu */}
            <KoaCard className="h-fit p-5 lg:col-span-4">
              <h2 className="mb-3.5 font-display text-[17px] font-semibold text-koa-text">
                Set kartu kamu
              </h2>

              <div className="space-y-2.5">
                {decks.map((deck) => {
                  const isActive = deck.id === activeDeck.id;
                  const hafalCount = deck.kartu.filter((c) => c.hafal).length;

                  return (
                    <button
                      key={deck.id}
                      type="button"
                      onClick={() => selectDeck(deck.id)}
                      className={`w-full rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                        isActive
                          ? "border-koa-green bg-[#E2F4EA]"
                          : "border-transparent bg-white hover:border-koa-border hover:bg-koa-canvas/60"
                      }`}
                    >
                      <p className="text-[14px] font-bold text-koa-text">
                        {deck.judul}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-koa-muted">
                        {deck.mataKuliah} · {hafalCount}/{deck.kartu.length}{" "}
                        hafal
                      </p>
                    </button>
                  );
                })}
              </div>
            </KoaCard>

            {/* Right: Kartu Flashcard */}
            <div className="space-y-5 lg:col-span-8">
              {!sessionDone && activeCard ? (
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
                      {activeDeck.kartu.filter((c) => c.hafal).length} dari{" "}
                      {activeDeck.kartu.length} kartu
                    </strong>{" "}
                    pada set <strong>{activeDeck.judul}</strong>.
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

              <KoaInput
                label="Sisi depan (Pertanyaan / Istilah)"
                placeholder="Apa fungsi PRIMARY KEY?"
                value={kartuDepan}
                onChange={(e) => setKartuDepan(e.target.value)}
                required
              />

              <KoaInput
                label="Sisi belakang (Jawaban / Penjelasan)"
                placeholder="Mengidentifikasi setiap baris data secara unik..."
                value={kartuBelakang}
                onChange={(e) => setKartuBelakang(e.target.value)}
                required
              />

              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </KoaButton>
                <KoaButton type="submit" variant="primary">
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
