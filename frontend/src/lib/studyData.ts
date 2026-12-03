// Struktur data diselaraskan dengan tabel migrasi backend Laravel
// (mata_kuliah, materi, kuis, flashcard, tugas, log_belajar)
// agar mudah disambungkan ke API Controller saat backend siap.

export interface MataKuliahItem {
  id: number;
  kode: string;
  nama: string;
  dosen: string;
  warna: string;
  totalMateri: number;
  selesaiMateri: number;
  terakhirDibuka: string;
}

export interface TugasItem {
  id: number;
  mataKuliah: string;
  judul: string;
  deadline: string;
  prioritas: "tinggi" | "sedang" | "rendah";
  selesai: boolean;
}

export interface StreakDay {
  key: string;
  hari: string;
  menit: number;
  selesai: boolean;
  isToday?: boolean;
  mood: "senang" | "semangat" | "fokus" | "santai" | "ngantuk";
}

export const INITIAL_MATA_KULIAH: MataKuliahItem[] = [
  {
    id: 1,
    kode: "CIF61012",
    nama: "Pemrograman Aplikasi Web",
    dosen: "Tim Dosen PAW-A",
    warna: "#2E8555",
    totalMateri: 12,
    selesaiMateri: 9,
    terakhirDibuka: "Baru saja",
  },
  {
    id: 2,
    kode: "CIF61008",
    nama: "Basis Data Lanjut",
    dosen: "Dr. Rina Kusuma",
    warna: "#B87B3B",
    totalMateri: 10,
    selesaiMateri: 7,
    terakhirDibuka: "Kemarin",
  },
  {
    id: 3,
    kode: "CIF61015",
    nama: "Interaksi Manusia & Komputer",
    dosen: "Budi Santoso, M.Kom",
    warna: "#5A3E2E",
    totalMateri: 8,
    selesaiMateri: 6,
    terakhirDibuka: "2 hari lalu",
  },
];

export const INITIAL_TUGAS: TugasItem[] = [
  {
    id: 1,
    mataKuliah: "Pemrograman Aplikasi Web",
    judul: "Implementasi Frontend MVC & Integrasi Auth",
    deadline: "Besok, 23:59",
    prioritas: "tinggi",
    selesai: false,
  },
  {
    id: 2,
    mataKuliah: "Basis Data Lanjut",
    judul: "Latihan Normalisasi & Indexing MySQL",
    deadline: "2 hari lagi",
    prioritas: "sedang",
    selesai: false,
  },
  {
    id: 3,
    mataKuliah: "Interaksi Manusia & Komputer",
    judul: "Review Prototype High-Fidelity KoaLearn",
    deadline: "4 hari lagi",
    prioritas: "rendah",
    selesai: true,
  },
];

export const DEFAULT_WEEKLY_STREAK: StreakDay[] = [
  { key: "sen", hari: "Sen", menit: 45, selesai: true, mood: "senang" },
  { key: "sel", hari: "Sel", menit: 50, selesai: true, mood: "semangat" },
  { key: "rab", hari: "Rab", menit: 35, selesai: true, mood: "fokus" },
  { key: "kam", hari: "Kam", menit: 60, selesai: true, mood: "semangat" },
  { key: "jum", hari: "Jum", menit: 40, selesai: true, mood: "santai" },
  { key: "sab", hari: "Sab", menit: 0, selesai: false, isToday: true, mood: "fokus" },
  { key: "min", hari: "Min", menit: 0, selesai: false, mood: "ngantuk" },
];

const STREAK_STORAGE_KEY = "koalearn_weekly_streak_v1";

export function loadWeeklyStreak(): StreakDay[] {
  if (typeof window === "undefined") return DEFAULT_WEEKLY_STREAK;
  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) return DEFAULT_WEEKLY_STREAK;
    const parsed = JSON.parse(raw) as StreakDay[];
    return Array.isArray(parsed) && parsed.length === 7
      ? parsed
      : DEFAULT_WEEKLY_STREAK;
  } catch {
    return DEFAULT_WEEKLY_STREAK;
  }
}

export function saveWeeklyStreak(days: StreakDay[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(days));
}
