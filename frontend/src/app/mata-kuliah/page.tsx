"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Image as ImageIcon, Trash2 } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import { useKoaToast } from "@/components/ui/KoaToast";
import type { ApiError } from "@/lib/api";
import {
  fetchMateriFile,
  generateQuizFromMateri,
  listMateri,
  removeMateri,
  setBookmark,
  uploadMateri,
  type MateriDto,
} from "@/lib/materiApi";
import {
  createMataKuliah,
  deleteMataKuliah,
  listMataKuliah,
  type MataKuliahDto,
} from "@/lib/mataKuliahApi";

interface MateriFile {
  id: number;
  mataKuliahId: number;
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
    mataKuliahId: m.mata_kuliah_id,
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
    mataKuliahId: 1,
    nama: "Bab 4 - Normalisasi Basis Data.pdf",
    mataKuliah: "Basis Data",
    info: "12 halaman · PDF",
    tipe: "PDF",
    ukuran: "2.4 MB",
    bookmarked: true,
  },
  {
    id: 2,
    mataKuliahId: 2,
    nama: "Slide REST API & Laravel Sanctum.pdf",
    mataKuliah: "Pemrograman Web",
    info: "28 halaman · PDF",
    tipe: "PDF",
    ukuran: "4.1 MB",
    bookmarked: true,
  },
  {
    id: 3,
    mataKuliahId: 1,
    nama: "Diagram ERD Sistem Akademik.png",
    mataKuliah: "Basis Data",
    info: "Gambar PNG",
    tipe: "PNG",
    ukuran: "840 KB",
    bookmarked: false,
  },
  {
    id: 4,
    mataKuliahId: 1,
    nama: "Catatan SQL Join & Indexing.pdf",
    mataKuliah: "Basis Data",
    info: "9 halaman · PDF",
    tipe: "PDF",
    ukuran: "1.2 MB",
    bookmarked: false,
  },
];

type ActiveFilter = "Semua" | "Bookmark" | number;

export default function MateriPage() {
  const router = useRouter();
  const toast = useKoaToast();
  const [files, setFiles] = useState<MateriFile[]>([]);
  const [mataKuliahList, setMataKuliahList] = useState<MataKuliahDto[]>([]);
  const [loadingMataKuliah, setLoadingMataKuliah] = useState(true);
  const [savingMataKuliah, setSavingMataKuliah] = useState(false);
  const [deletingMataKuliahId, setDeletingMataKuliahId] = useState<number | null>(null);
  const [mataKuliahError, setMataKuliahError] = useState("");
  const [manageMataKuliahOpen, setManageMataKuliahOpen] = useState(false);
  const [newMataKuliahCode, setNewMataKuliahCode] = useState("");
  const [newMataKuliahName, setNewMataKuliahName] = useState("");
  const [newMataKuliahLecturer, setNewMataKuliahLecturer] = useState("");
  // true selama endpoint /materi belum ada di backend
  const [simulasi, setSimulasi] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("Semua");
  const [previewFile, setPreviewFile] = useState<MateriFile | null>(null);

  // Modal Unggah Materi
  const [uploadOpen, setUploadOpen] = useState(false);
  const [namaFile, setNamaFile] = useState("");
  const [matkulFile, setMatkulFile] = useState("");
  const [berkas, setBerkas] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [quizMateri, setQuizMateri] = useState<MateriFile | null>(null);
  const [questionCount, setQuestionCount] = useState("5");
  const [quizConsent, setQuizConsent] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState("");
  const [pendingDeleteFile, setPendingDeleteFile] = useState<MateriFile | null>(
    null
  );
  const [deletingFile, setDeletingFile] = useState(false);
  const [pendingDeleteCourse, setPendingDeleteCourse] =
    useState<MataKuliahDto | null>(null);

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
    let active = true;
    listMataKuliah()
      .then((data) => {
        if (active) setMataKuliahList(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const apiError = error as ApiError;
        setMataKuliahError(apiError.message || "Daftar mata kuliah gagal dimuat.");
      })
      .finally(() => {
        if (active) setLoadingMataKuliah(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!previewFile || previewFile.url || simulasi) return;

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

  function openPreview(file: MateriFile) {
    setErrorMsg("");
    setPreviewUrl(file.url ?? "");
    setPreviewFile(file);
  }

  function closePreview() {
    setPreviewFile(null);
    setPreviewUrl("");
  }

  const filtered = files.filter((f) => {
    const matchSearch =
      f.nama.toLowerCase().includes(search.toLowerCase()) ||
      f.mataKuliah.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (activeFilter === "Bookmark") return f.bookmarked;
    if (activeFilter === "Semua") return true;
    return f.mataKuliahId === activeFilter;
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

  async function confirmDeleteFile() {
    if (!pendingDeleteFile || deletingFile) return;
    setDeletingFile(true);
    setErrorMsg("");
    try {
      if (!simulasi) await removeMateri(pendingDeleteFile.id);
      if (pendingDeleteFile.url) URL.revokeObjectURL(pendingDeleteFile.url);
      setFiles((prev) => prev.filter((f) => f.id !== pendingDeleteFile.id));
      toast(`"${pendingDeleteFile.nama}" berhasil dihapus.`);
      setPendingDeleteFile(null);
    } catch (err) {
      setErrorMsg((err as ApiError).message);
      setPendingDeleteFile(null);
    } finally {
      setDeletingFile(false);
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

  async function handleCreateMataKuliah(event: React.FormEvent) {
    event.preventDefault();
    setSavingMataKuliah(true);
    setMataKuliahError("");
    try {
      const created = await createMataKuliah({
        kode: newMataKuliahCode.trim(),
        nama: newMataKuliahName.trim(),
        dosen: newMataKuliahLecturer.trim() || null,
        warna: "#2E8555",
      });
      setMataKuliahList((current) => [created, ...current]);
      setNewMataKuliahCode("");
      setNewMataKuliahName("");
      setNewMataKuliahLecturer("");
    } catch (error) {
      const apiError = error as ApiError;
      setMataKuliahError(apiError.message || "Mata kuliah gagal disimpan.");
    } finally {
      setSavingMataKuliah(false);
    }
  }

  async function confirmDeleteMataKuliah() {
    if (!pendingDeleteCourse || deletingMataKuliahId !== null) return;
    const course = pendingDeleteCourse;

    setDeletingMataKuliahId(course.id);
    setMataKuliahError("");
    try {
      await deleteMataKuliah(course.id);
      setMataKuliahList((current) =>
        current.filter((item) => item.id !== course.id)
      );
      setFiles((current) =>
        current.filter((file) => file.mataKuliahId !== course.id)
      );
      setActiveFilter((current) =>
        current === course.id ? "Semua" : current
      );
      setMatkulFile((current) =>
        Number(current) === course.id ? "" : current
      );
      toast(`Mata kuliah "${course.nama}" dihapus.`);
      setPendingDeleteCourse(null);
    } catch (error) {
      const apiError = error as ApiError;
      setMataKuliahError(apiError.message || "Mata kuliah gagal dihapus.");
      setPendingDeleteCourse(null);
    } finally {
      setDeletingMataKuliahId(null);
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!berkas) {
      setUploadError("Pilih file dulu.");
      return;
    }
    if (!namaFile.trim()) return;
    const course = mataKuliahList.find(
      (item) => item.id === Number(matkulFile)
    );
    if (!course) {
      setUploadError("Pilih mata kuliah yang terdaftar di akunmu.");
      return;
    }

    const tipe = berkas.type === "application/pdf" ? "PDF" : "PNG";
    const ext = tipe === "PDF" ? ".pdf" : ".png";
    const nama = namaFile.trim().toLowerCase().endsWith(ext)
      ? namaFile.trim()
      : `${namaFile.trim()}${ext}`;
    setUploading(true);
    setUploadError("");
    try {
      const baru: MateriFile = simulasi
        ? {
            ...toMateriFile({
              id: Date.now(),
              mata_kuliah_id: course.id,
              nama,
              mata_kuliah: course.nama,
              tipe,
              ukuran: berkas.size,
              bookmarked: false,
            }),
            url: URL.createObjectURL(berkas),
          }
        : toMateriFile(await uploadMateri(berkas, nama, course.id));
      setFiles((prev) => [baru, ...prev]);
      closeUpload();
    } catch (err) {
      const apiErr = err as ApiError;
      setUploadError(Object.values(apiErr.errors ?? {})[0]?.[0] ?? apiErr.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleGenerateQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!quizMateri || !quizConsent) return;

    setGeneratingQuiz(true);
    setQuizError("");
    try {
      await generateQuizFromMateri(
        quizMateri.id,
        Number(questionCount),
        quizConsent
      );
      toast(`Kuis AI dari "${quizMateri.nama}" berhasil dibuat!`);
      setQuizMateri(null);
      router.push("/kuis");
    } catch (error) {
      const apiError = error as ApiError;
      setQuizError(apiError.message || "Kuis gagal dibuat dari materi.");
    } finally {
      setGeneratingQuiz(false);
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
                variant="outline"
                onClick={() => {
                  setMataKuliahError("");
                  setManageMataKuliahOpen(true);
                }}
                className="h-11 rounded-xl px-5"
              >
                Kelola mata kuliah
              </KoaButton>
              <KoaButton
                variant="primary"
                onClick={() => setUploadOpen(true)}
                disabled={loadingMataKuliah || mataKuliahList.length === 0}
                title={
                  mataKuliahList.length === 0
                    ? "Tambahkan mata kuliah di akunmu terlebih dahulu."
                    : undefined
                }
                className="h-11 rounded-xl px-5"
              >
                Unggah materi
              </KoaButton>
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveFilter("Semua")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === "Semua"
                  ? "bg-koa-green text-white"
                  : "bg-koa-chip text-koa-green-dark hover:bg-[#CBEED9]"
              }`}
            >
              Semua
            </button>
            {mataKuliahList.map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => setActiveFilter(course.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  activeFilter === course.id
                    ? "bg-koa-green text-white"
                    : "bg-koa-chip text-koa-green-dark hover:bg-[#CBEED9]"
                }`}
              >
                {course.nama}
              </button>
            ))}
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

          {mataKuliahError && (
            <p role="alert" className="rounded-2xl bg-koa-error-bg px-4 py-2.5 text-xs font-bold text-koa-error-text">
              {mataKuliahError}
            </p>
          )}
          {!loadingMataKuliah && !mataKuliahError && mataKuliahList.length === 0 && (
            <p className="rounded-2xl bg-[#FDF0D5] px-4 py-2.5 text-xs font-bold text-[#6F4817]">
              Tambahkan mata kuliah di akunmu sebelum mengunggah materi.
            </p>
          )}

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
                        onClick={() => openPreview(file)}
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
                      <button
                        type="button"
                        disabled={simulasi}
                        onClick={() => {
                          setQuizMateri(file);
                          setQuestionCount("5");
                          setQuizConsent(false);
                          setQuizError("");
                        }}
                        title={simulasi ? "Unggah materi ke backend untuk membuat kuis." : undefined}
                        className="rounded-full bg-[#FDF0D5] px-4 py-1.5 text-xs font-bold text-[#6F4817] transition-colors hover:bg-[#F9E3B8] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Buat kuis AI
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPendingDeleteFile(file)}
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
            onClose={closePreview}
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
                onClick={closePreview}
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
              <div>
                <label
                  htmlFor="materi-mata-kuliah"
                  className="mb-1.5 block text-[13px] font-bold text-koa-text"
                >
                  Mata kuliah
                </label>
                <select
                  id="materi-mata-kuliah"
                  value={matkulFile}
                  onChange={(event) => setMatkulFile(event.target.value)}
                  required
                  className="h-11 w-full rounded-xl border border-koa-border bg-white px-3 text-sm text-koa-text focus:border-koa-green-focus focus:outline-none"
                >
                  <option value="">Pilih mata kuliah</option>
                  {mataKuliahList.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.nama} ({course.kode})
                    </option>
                  ))}
                </select>
              </div>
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

          <KoaModal
            open={manageMataKuliahOpen}
            title="Mata kuliah saya"
            subtitle="Daftar ini hanya berlaku untuk akunmu."
            onClose={() => setManageMataKuliahOpen(false)}
          >
            <div className="space-y-5">
              <form onSubmit={handleCreateMataKuliah} className="space-y-3">
                <KoaInput
                  label="Kode mata kuliah"
                  placeholder="Contoh: CIF61020"
                  value={newMataKuliahCode}
                  onChange={(event) => setNewMataKuliahCode(event.target.value)}
                  required
                />
                <KoaInput
                  label="Nama mata kuliah"
                  placeholder="Contoh: Jaringan Komputer"
                  value={newMataKuliahName}
                  onChange={(event) => setNewMataKuliahName(event.target.value)}
                  required
                />
                <KoaInput
                  label="Dosen pengampu (opsional)"
                  placeholder="Contoh: Tim Dosen FILKOM"
                  value={newMataKuliahLecturer}
                  onChange={(event) => setNewMataKuliahLecturer(event.target.value)}
                />
                <div className="flex justify-end">
                  <KoaButton
                    type="submit"
                    variant="primary"
                    isLoading={savingMataKuliah}
                    loadingText="Menyimpan..."
                  >
                    Tambah mata kuliah
                  </KoaButton>
                </div>
              </form>

              {mataKuliahError && (
                <p role="alert" className="text-sm font-semibold text-koa-error-text">
                  {mataKuliahError}
                </p>
              )}
              {loadingMataKuliah ? (
                <p className="py-2 text-sm font-semibold text-koa-muted">
                  Memuat mata kuliah...
                </p>
              ) : mataKuliahList.length === 0 ? (
                <p className="py-2 text-sm font-semibold text-koa-muted">
                  Belum ada mata kuliah di akun ini.
                </p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {mataKuliahList.map((course) => (
                    <div
                      key={course.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-koa-border px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-koa-text">
                          {course.nama}
                        </p>
                        <p className="text-xs font-semibold text-koa-muted">
                          {course.kode}
                          {course.dosen ? ` · ${course.dosen}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={deletingMataKuliahId !== null}
                        onClick={() => setPendingDeleteCourse(course)}
                        className="shrink-0 rounded-full bg-[#FDECEB] px-3 py-1.5 text-xs font-bold text-[#C9433B] transition-colors hover:bg-[#FADAD7] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                      >
                        {deletingMataKuliahId === course.id ? "Menghapus..." : "Hapus"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </KoaModal>

          {/* Modal Konfirmasi Hapus Materi */}
          <KoaModal
            open={Boolean(pendingDeleteFile)}
            title="Hapus materi?"
            subtitle="File materi akan dihapus permanen dari ruang belajarmu."
            onClose={() => setPendingDeleteFile(null)}
            maxWidthClass="max-w-md"
          >
            {pendingDeleteFile && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#E99A95] bg-[#FDECEB] p-4 text-sm">
                  <p className="break-all font-bold text-koa-text">
                    {pendingDeleteFile.nama}
                  </p>
                  <p className="text-xs text-koa-muted">
                    {pendingDeleteFile.mataKuliah} · {pendingDeleteFile.ukuran}
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <KoaButton
                    variant="outline"
                    onClick={() => setPendingDeleteFile(null)}
                  >
                    Batal
                  </KoaButton>
                  <KoaButton
                    variant="danger"
                    isLoading={deletingFile}
                    loadingText="Menghapus..."
                    onClick={() => void confirmDeleteFile()}
                  >
                    Ya, hapus materi
                  </KoaButton>
                </div>
              </div>
            )}
          </KoaModal>

          {/* Modal Konfirmasi Hapus Mata Kuliah */}
          <KoaModal
            open={Boolean(pendingDeleteCourse)}
            title="Hapus mata kuliah?"
            subtitle="Semua materi yang terkait dengan mata kuliah ini juga akan terhapus."
            onClose={() => setPendingDeleteCourse(null)}
            maxWidthClass="max-w-md"
          >
            {pendingDeleteCourse && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#E99A95] bg-[#FDECEB] p-4 text-sm">
                  <p className="font-bold text-koa-text">
                    {pendingDeleteCourse.nama}
                  </p>
                  <p className="text-xs text-koa-muted">
                    {pendingDeleteCourse.kode}
                    {pendingDeleteCourse.dosen
                      ? ` · ${pendingDeleteCourse.dosen}`
                      : ""}
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <KoaButton
                    variant="outline"
                    onClick={() => setPendingDeleteCourse(null)}
                  >
                    Batal
                  </KoaButton>
                  <KoaButton
                    variant="danger"
                    isLoading={deletingMataKuliahId === pendingDeleteCourse.id}
                    loadingText="Menghapus..."
                    onClick={() => void confirmDeleteMataKuliah()}
                  >
                    Ya, hapus mata kuliah
                  </KoaButton>
                </div>
              </div>
            )}
          </KoaModal>

          <KoaModal
            open={Boolean(quizMateri)}
            title="Buat kuis dari materi"
            subtitle={quizMateri?.nama ?? ""}
            onClose={() => {
              if (!generatingQuiz) setQuizMateri(null);
            }}
            maxWidthClass="max-w-lg"
          >
            <form onSubmit={handleGenerateQuiz} className="space-y-4">
              <KoaInput
                label="Jumlah soal (1–20)"
                type="number"
                min={1}
                max={20}
                value={questionCount}
                onChange={(event) => setQuestionCount(event.target.value)}
                required
              />
              <p className="rounded-xl bg-[#FDF0D5] px-4 py-3 text-xs font-semibold leading-relaxed text-[#6F4817]">
                File ini akan dikirim ke Google Gemini Free untuk membuat soal.
                Pada layanan gratis, Google dapat menggunakan input untuk
                meningkatkan produknya dan peninjau manusia dapat memprosesnya. Jangan gunakan
                dokumen rahasia, sensitif, atau berisi data pribadi.
              </p>
              <label className="flex items-start gap-2 text-sm font-semibold text-koa-text">
                <input
                  type="checkbox"
                  checked={quizConsent}
                  onChange={(event) => setQuizConsent(event.target.checked)}
                  required
                  className="mt-0.5 accent-[#2E8555]"
                />
                <span>Saya setuju mengirim materi terpilih ke Gemini untuk membuat kuis.</span>
              </label>
              {quizError && (
                <p role="alert" className="text-sm font-semibold text-koa-error-text">
                  {quizError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  disabled={generatingQuiz}
                  onClick={() => setQuizMateri(null)}
                >
                  Batal
                </KoaButton>
                <KoaButton
                  type="submit"
                  variant="primary"
                  disabled={!quizConsent}
                  isLoading={generatingQuiz}
                  loadingText="Membuat kuis..."
                >
                  Buat kuis AI
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}
