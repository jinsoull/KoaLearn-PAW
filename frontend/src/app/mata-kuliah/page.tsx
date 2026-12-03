"use client";

import React, { useState } from "react";
import { FileText, Image as ImageIcon, Trash2 } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";

interface MateriFile {
  id: number;
  nama: string;
  mataKuliah: string;
  info: string;
  tipe: "PDF" | "PNG";
  ukuran: string;
  bookmarked: boolean;
}

const INITIAL_MATERI: MateriFile[] = [
  {
    id: 1,
    nama: "Bab 4 - Normalisasi Basis Data.pdf",
    mataKuliah: "Basis Data",
    info: "12 halaman · PDF",
    tipe: "PDF",
    ukuran: "2.4 MB",
    bookmarked: true,
  },
  {
    id: 2,
    nama: "Slide REST API & Laravel Sanctum.pdf",
    mataKuliah: "Pemrograman Web",
    info: "28 halaman · PDF",
    tipe: "PDF",
    ukuran: "4.1 MB",
    bookmarked: true,
  },
  {
    id: 3,
    nama: "Diagram ERD Sistem Akademik.png",
    mataKuliah: "Basis Data",
    info: "Gambar PNG",
    tipe: "PNG",
    ukuran: "840 KB",
    bookmarked: false,
  },
  {
    id: 4,
    nama: "Catatan SQL Join & Indexing.pdf",
    mataKuliah: "Basis Data",
    info: "9 halaman · PDF",
    tipe: "PDF",
    ukuran: "1.2 MB",
    bookmarked: false,
  },
];

type FilterTab = "Semua" | "Basis Data" | "Pemrograman Web" | "Bookmark";

export default function MateriPage() {
  const [files, setFiles] = useState<MateriFile[]>(INITIAL_MATERI);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("Semua");
  const [previewFile, setPreviewFile] = useState<MateriFile | null>(null);

  // Modal Unggah Materi
  const [uploadOpen, setUploadOpen] = useState(false);
  const [namaFile, setNamaFile] = useState("");
  const [matkulFile, setMatkulFile] = useState("Basis Data");
  const [tipeFile, setTipeFile] = useState<"PDF" | "PNG">("PDF");

  const filtered = files.filter((f) => {
    const matchSearch =
      f.nama.toLowerCase().includes(search.toLowerCase()) ||
      f.mataKuliah.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (activeFilter === "Bookmark") return f.bookmarked;
    if (activeFilter === "Semua") return true;
    return f.mataKuliah === activeFilter;
  });

  function toggleBookmark(id: number) {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, bookmarked: !f.bookmarked } : f))
    );
  }

  function deleteFile(id: number) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!namaFile.trim()) return;
    const ext = tipeFile === "PDF" ? ".pdf" : ".png";
    const cleanName = namaFile.trim().endsWith(ext)
      ? namaFile.trim()
      : `${namaFile.trim()}${ext}`;

    setFiles((prev) => [
      {
        id: Date.now(),
        nama: cleanName,
        mataKuliah: matkulFile.trim() || "Basis Data",
        info: tipeFile === "PDF" ? "10 halaman · PDF" : "Gambar PNG",
        tipe: tipeFile,
        ukuran: tipeFile === "PDF" ? "1.6 MB" : "620 KB",
        bookmarked: false,
      },
      ...prev,
    ]);
    setNamaFile("");
    setUploadOpen(false);
  }

  return (
    <KoaAppShell cornerKoala="calm">
      {() => (
        <div className="mx-auto max-w-[1140px] space-y-5">
          {/* Header + Search + Unggah */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="font-display text-[28px] font-semibold text-koa-text">
              Materi
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari materi..."
                className="h-11 w-full rounded-2xl border border-koa-border bg-white px-4 text-sm text-koa-text placeholder:text-koa-muted/75 focus:border-koa-green-focus focus:outline-none sm:w-64"
              />
              <KoaButton
                variant="primary"
                onClick={() => setUploadOpen(true)}
                className="h-11 rounded-xl px-5"
              >
                Unggah materi
              </KoaButton>
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {(["Semua", "Basis Data", "Pemrograman Web"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    activeFilter === tab
                      ? "bg-koa-green text-white"
                      : "bg-koa-chip text-koa-green-dark hover:bg-[#CBEED9]"
                  }`}
                >
                  {tab}
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => setActiveFilter("Bookmark")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === "Bookmark"
                  ? "bg-[#B87B3B] text-white"
                  : "bg-[#FDF0D5] text-[#6F4817] hover:bg-[#F9E3B8]"
              }`}
            >
              ★ Bookmark
            </button>
          </div>

          {/* File List */}
          {filtered.length === 0 ? (
            <KoaCard className="py-12 text-center">
              <p className="font-display text-lg font-semibold text-koa-text">
                Materi tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-koa-muted">
                Coba ubah kata kunci pencarian atau pilih filter lain.
              </p>
            </KoaCard>
          ) : (
            <div className="space-y-4">
              {filtered.map((file) => (
                <KoaCard
                  key={file.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          file.tipe === "PDF"
                            ? "bg-koa-chip text-koa-green"
                            : "bg-[#FDF0D5] text-[#B87B3B]"
                        }`}
                      >
                        {file.tipe === "PDF" ? (
                          <FileText size={20} />
                        ) : (
                          <ImageIcon size={20} />
                        )}
                      </div>
                      <div>
                        <h2 className="font-display text-base font-semibold text-koa-text">
                          {file.nama}
                        </h2>
                        <p className="mt-0.5 text-xs font-semibold text-koa-muted">
                          {file.mataKuliah} · {file.info} · {file.ukuran}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewFile(file)}
                        className="rounded-full bg-koa-chip px-4 py-1.5 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
                      >
                        Preview file
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(file.id)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          file.bookmarked
                            ? "bg-[#FDF0D5] text-[#6F4817]"
                            : "bg-koa-chip text-koa-green-dark hover:bg-[#CBEED9]"
                        }`}
                      >
                        {file.bookmarked ? "★ Tersimpan" : "☆ Bookmark"}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteFile(file.id)}
                    aria-label={`Hapus ${file.nama}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-xl border border-koa-border text-koa-muted transition-colors hover:border-koa-error-text/40 hover:bg-koa-error-bg hover:text-koa-error-text sm:self-center cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </KoaCard>
              ))}
            </div>
          )}

          {/* Modal Preview File */}
          <KoaModal
            open={Boolean(previewFile)}
            title={previewFile?.nama ?? "Preview Materi"}
            subtitle={
              previewFile
                ? `${previewFile.mataKuliah} · ${previewFile.info} · ${previewFile.ukuran}`
                : ""
            }
            onClose={() => setPreviewFile(null)}
          >
            <div className="rounded-2xl border border-koa-border bg-koa-canvas p-6 text-center">
              <p className="font-display text-base font-semibold text-koa-text">
                Pratinjau dokumen {previewFile?.tipe}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-koa-muted">
                File siap ditampilkan langsung setelah endpoint penyimpanan
                materi Laravel dihubungkan.
              </p>
            </div>
            <div className="mt-4 flex justify-end">
              <KoaButton
                variant="primary"
                onClick={() => setPreviewFile(null)}
              >
                Tutup preview
              </KoaButton>
            </div>
          </KoaModal>

          {/* Modal Unggah Materi */}
          <KoaModal
            open={uploadOpen}
            title="Unggah materi kuliah"
            subtitle="Tambahkan catatan PDF atau gambar diagram ke ruang belajar."
            onClose={() => setUploadOpen(false)}
          >
            <form onSubmit={handleUpload} className="space-y-4">
              <KoaInput
                label="Nama file materi"
                placeholder="Contoh: Ringkasan Bab 5 Transaksi SQL"
                value={namaFile}
                onChange={(e) => setNamaFile(e.target.value)}
                required
              />
              <KoaInput
                label="Mata kuliah"
                placeholder="Contoh: Basis Data"
                value={matkulFile}
                onChange={(e) => setMatkulFile(e.target.value)}
                required
              />
              <div>
                <span className="mb-1.5 block text-[13px] font-bold text-koa-text">
                  Format file
                </span>
                <div className="flex gap-2">
                  {(["PDF", "PNG"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTipeFile(t)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                        tipeFile === t
                          ? "bg-koa-green text-white"
                          : "bg-koa-panel text-koa-muted"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={() => setUploadOpen(false)}
                >
                  Batal
                </KoaButton>
                <KoaButton type="submit" variant="primary">
                  Simpan materi
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}
