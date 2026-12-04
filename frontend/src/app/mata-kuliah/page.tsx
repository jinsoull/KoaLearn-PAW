"use client";

import React, { useEffect, useState } from "react";
import { FileText, Image as ImageIcon, Trash2 } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import type { ApiError } from "@/lib/api";
import {
  fetchMateriFile,
  listMateri,
  removeMateri,
  setBookmark,
  uploadMateri,
  type MateriDto,
} from "@/lib/materiApi";

interface MateriFile {
  id: number;
  nama: string;
  mataKuliah: string;
  info: string;
  tipe: "PDF" | "PNG";
  ukuran: string;
  bookmarked: boolean;
  url?: string; // URL file lokal (mode simulasi)
}

const MAX_BYTES = 10 * 1024 * 1024;

function formatUkuran(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function toMateriFile(m: MateriDto): MateriFile {
  return {
    id: m.id,
    nama: m.nama,
    mataKuliah: m.mata_kuliah,
    info: m.tipe === "PDF" ? "Dokumen PDF" : "Gambar PNG",
    tipe: m.tipe,
    ukuran: formatUkuran(m.ukuran),
    bookmarked: m.bookmarked,
  };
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
  const [files, setFiles] = useState<MateriFile[]>([]);
  // true selama endpoint /materi belum ada di backend
  const [simulasi, setSimulasi] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("Semua");
  const [previewFile, setPreviewFile] = useState<MateriFile | null>(null);

  // Modal Unggah Materi
  const [uploadOpen, setUploadOpen] = useState(false);
  const [namaFile, setNamaFile] = useState("");
  const [matkulFile, setMatkulFile] = useState("Basis Data");
  const [berkas, setBerkas] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    listMateri()
      .then((data) => setFiles(data.map(toMateriFile)))
      .catch((err: ApiError) => {
        if (err.status === 404) {
          setSimulasi(true);
          setFiles(INITIAL_MATERI);
        } else {
          setErrorMsg(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setPreviewUrl("");
    if (!previewFile) return;
    if (previewFile.url) {
      setPreviewUrl(previewFile.url);
      return;
    }
    if (simulasi) return;

    let cancelled = false;
    let objectUrl = "";
    fetchMateriFile(previewFile.id)
      .then((url) => {
        objectUrl = url;
        if (cancelled) URL.revokeObjectURL(url);
        else setPreviewUrl(url);
      })
      .catch((err: ApiError) => {
        if (!cancelled) setErrorMsg(err.message);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [previewFile, simulasi]);

  const filtered = files.filter((f) => {
    const matchSearch =
      f.nama.toLowerCase().includes(search.toLowerCase()) ||
      f.mataKuliah.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (activeFilter === "Bookmark") return f.bookmarked;
    if (activeFilter === "Semua") return true;
    return f.mataKuliah === activeFilter;
  });

  function flipBookmark(id: number) {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, bookmarked: !f.bookmarked } : f))
    );
  }

  async function toggleBookmark(id: number) {
    setErrorMsg("");
    flipBookmark(id);
    if (simulasi) return;
    try {
      await setBookmark(id);
    } catch (err) {
      flipBookmark(id); // batalkan kalau server menolak
      setErrorMsg((err as ApiError).message);
    }
  }

  async function deleteFile(file: MateriFile) {
    if (!window.confirm(`Hapus "${file.nama}"?`)) return;
    setErrorMsg("");
    try {
      if (!simulasi) await removeMateri(file.id);
      if (file.url) URL.revokeObjectURL(file.url);
      setFiles((prev) => prev.filter((f) => f.id !== file.id));
    } catch (err) {
      setErrorMsg((err as ApiError).message);
    }
  }

  function pickFile(file: File | null) {
    setUploadError("");
    setBerkas(null);
    if (!file) return;
    if (!["application/pdf", "image/png"].includes(file.type)) {
      setUploadError("Hanya file PDF atau PNG.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Ukuran file maksimal 10 MB.");
      return;
    }
    setBerkas(file);
    setNamaFile((prev) => prev || file.name.replace(/\.(pdf|png)$/i, ""));
  }

  function closeUpload() {
    setUploadOpen(false);
    setBerkas(null);
    setNamaFile("");
    setUploadError("");
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!berkas) {
      setUploadError("Pilih file dulu.");
      return;
    }
    if (!namaFile.trim()) return;

    const tipe = berkas.type === "application/pdf" ? "PDF" : "PNG";
    const ext = tipe === "PDF" ? ".pdf" : ".png";
    const nama = namaFile.trim().toLowerCase().endsWith(ext)
      ? namaFile.trim()
      : `${namaFile.trim()}${ext}`;
    const mataKuliah = matkulFile.trim() || "Basis Data";

    setUploading(true);
    setUploadError("");
    try {
      const baru: MateriFile = simulasi
        ? {
            ...toMateriFile({
              id: Date.now(),
              nama,
              mata_kuliah: mataKuliah,
              tipe,
              ukuran: berkas.size,
              bookmarked: false,
            }),
            url: URL.createObjectURL(berkas),
          }
        : toMateriFile(await uploadMateri(berkas, nama, mataKuliah));
      setFiles((prev) => [baru, ...prev]);
      closeUpload();
    } catch (err) {
      const apiErr = err as ApiError;
      setUploadError(Object.values(apiErr.errors ?? {})[0]?.[0] ?? apiErr.message);
    } finally {
      setUploading(false);
    }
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

          {simulasi && (
            <p className="rounded-2xl bg-[#FDF0D5] px-4 py-2.5 text-xs font-bold text-[#6F4817]">
              Mode simulasi: API materi belum tersedia, perubahan hilang saat halaman dimuat ulang.
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="rounded-2xl bg-koa-error-bg px-4 py-2.5 text-xs font-bold text-koa-error-text">
              {errorMsg}
            </p>
          )}

          {/* File List */}
          {loading ? (
            <p className="py-12 text-center text-sm font-semibold text-koa-muted">
              Memuat materi...
            </p>
          ) : filtered.length === 0 ? (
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
                        <h2 className="break-all font-display text-base font-semibold text-koa-text">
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
                    onClick={() => deleteFile(file)}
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
            {previewUrl && previewFile?.tipe === "PDF" ? (
              <iframe
                src={previewUrl}
                title={previewFile.nama}
                className="h-[60vh] w-full rounded-2xl border border-koa-border"
              />
            ) : previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt={previewFile?.nama ?? "Preview materi"}
                className="max-h-[60vh] w-full rounded-2xl border border-koa-border object-contain"
              />
            ) : (
              <p className="rounded-2xl border border-koa-border bg-koa-canvas p-6 text-center text-xs text-koa-muted">
                {simulasi
                  ? "Ini data contoh, belum ada file aslinya. Unggah file untuk mencoba preview."
                  : "Memuat file..."}
              </p>
            )}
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
            onClose={closeUpload}
          >
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label htmlFor="berkas-materi" className="mb-1.5 block text-[13px] font-bold text-koa-text">
                  File (PDF/PNG, maks. 10 MB)
                </label>
                <input
                  id="berkas-materi"
                  type="file"
                  accept="application/pdf,image/png"
                  onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded-xl border border-koa-border bg-white p-2 text-sm text-koa-text file:mr-3 file:rounded-full file:border-0 file:bg-koa-chip file:px-4 file:py-1.5 file:text-xs file:font-bold file:text-koa-green-dark"
                />
              </div>
              {uploadError && (
                <p role="alert" className="text-xs font-bold text-koa-error-text">
                  {uploadError}
                </p>
              )}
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
              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={closeUpload}
                >
                  Batal
                </KoaButton>
                <KoaButton type="submit" variant="primary" isLoading={uploading}>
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
