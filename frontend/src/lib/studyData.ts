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

// ---------- Kuis (tabel kuis) ----------
export interface QuizQuestion {
  id: number;
  pertanyaan: string;
  ringkasan: string;
  opsi: { kode: "A" | "B" | "C" | "D"; teks: string }[];
  kunci?: "A" | "B" | "C" | "D";
}

export interface QuizSet {
  id: number;
  mataKuliah: string;
  judul: string;
  skorTerbaik: number | null;
  soal: QuizQuestion[];
}

export interface QuizHistoryItem {
  id: number;
  judul: string;
  mataKuliah: string;
  tanggal: string;
  skor: number;
}

export const INITIAL_QUIZ_SETS: QuizSet[] = [
  {
    id: 1,
    mataKuliah: "Basis Data",
    judul: "Normalisasi 1NF – BCNF",
    skorTerbaik: 90,
    soal: [
      {
        id: 1,
        ringkasan: "Pengertian nilai atomik pada 1NF",
        pertanyaan:
          "Apa syarat paling mendasar agar sebuah tabel memenuhi bentuk normal pertama (1NF)?",
        opsi: [
          { kode: "A", teks: "Setiap kolom hanya berisi satu nilai atomik dan tidak ada atribut multivalue" },
          { kode: "B", teks: "Tidak memiliki foreign key ke tabel lain" },
          { kode: "C", teks: "Semua atribut non-kunci bergantung transitif pada primary key" },
          { kode: "D", teks: "Tabel wajib memiliki minimal tiga atribut" },
        ],
        kunci: "A",
      },
      {
        id: 2,
        ringkasan: "Ketergantungan parsial pada 2NF",
        pertanyaan:
          "Syarat utama relasi basis data agar memenuhi bentuk normal kedua (2NF) adalah...",
        opsi: [
          { kode: "A", teks: "Tidak memiliki atribut multivalue dan semua nilai atomik" },
          { kode: "B", teks: "Sudah 1NF dan tidak ada ketergantungan parsial terhadap sebagian primary key" },
          { kode: "C", teks: "Tidak ada ketergantungan transitif antar atribut non-kunci" },
          { kode: "D", teks: "Setiap determinan merupakan candidate key" },
        ],
        kunci: "B",
      },
      {
        id: 3,
        ringkasan: "Perbedaan 3NF dan BCNF",
        pertanyaan:
          "Apa kondisi tambahan yang membedakan BCNF dari 3NF?",
        opsi: [
          { kode: "A", teks: "BCNF mengizinkan atribut multivalue untuk efisiensi query" },
          { kode: "B", teks: "BCNF hanya berlaku jika tabel punya composite key" },
          { kode: "C", teks: "BCNF menghapus seluruh foreign key dalam relasi" },
          { kode: "D", teks: "Untuk setiap ketergantungan fungsional X → Y, X harus merupakan superkey" },
        ],
        kunci: "D",
      },
    ],
  },
  {
    id: 2,
    mataKuliah: "Pemrograman Web",
    judul: "Laravel Routing & Auth",
    skorTerbaik: 85,
    soal: [
      {
        id: 1,
        ringkasan: "Fungsi middleware auth:sanctum",
        pertanyaan:
          "Apa fungsi utama middleware `auth:sanctum` pada route API di Laravel?",
        opsi: [
          { kode: "A", teks: "Meng-compile file CSS Tailwind secara otomatis" },
          { kode: "B", teks: "Memastikan request memiliki Bearer token autentikasi yang valid" },
          { kode: "C", teks: "Membuat migrasi tabel database baru" },
          { kode: "D", teks: "Mengubah format response menjadi HTML Blade" },
        ],
        kunci: "B",
      },
      {
        id: 2,
        ringkasan: "Peran Controller pada arsitektur MVC",
        pertanyaan:
          "Dalam pola MVC, lapisan mana yang bertugas menerima request HTTP, memvalidasi input, dan mengoordinasikan Model?",
        opsi: [
          { kode: "A", teks: "Controller" },
          { kode: "B", teks: "Migration" },
          { kode: "C", teks: "Stylesheet" },
          { kode: "D", teks: "Seeder" },
        ],
        kunci: "A",
      },
    ],
  },
  {
    id: 3,
    mataKuliah: "Struktur Data",
    judul: "Struktur Data Tree",
    skorTerbaik: null,
    soal: [
      {
        id: 1,
        ringkasan: "Properti Binary Search Tree (BST)",
        pertanyaan:
          "Pada Binary Search Tree (BST), nilai node pada subtree sebelah kiri selalu...",
        opsi: [
          { kode: "A", teks: "Lebih besar dari nilai parent-nya" },
          { kode: "B", teks: "Lebih kecil dari nilai parent-nya" },
          { kode: "C", teks: "Sama dengan nilai root" },
          { kode: "D", teks: "Selalu bernilai genap" },
        ],
        kunci: "B",
      },
      {
        id: 2,
        ringkasan: "Traversal Inorder pada BST",
        pertanyaan:
          "Urutan kunjungan traversal Inorder pada binary tree adalah...",
        opsi: [
          { kode: "A", teks: "Root → Kiri → Kanan" },
          { kode: "B", teks: "Kiri → Kanan → Root" },
          { kode: "C", teks: "Kiri → Root → Kanan" },
          { kode: "D", teks: "Kanan → Root → Kiri" },
        ],
        kunci: "C",
      },
    ],
  },
];

export const INITIAL_QUIZ_HISTORY: QuizHistoryItem[] = [
  {
    id: 1,
    judul: "Normalisasi 1NF – BCNF",
    mataKuliah: "Basis Data",
    tanggal: "28 Nov 2026",
    skor: 90,
  },
  {
    id: 2,
    judul: "Laravel Routing & Auth",
    mataKuliah: "Pemrograman Web",
    tanggal: "26 Nov 2026",
    skor: 85,
  },
  {
    id: 3,
    judul: "SQL Join & Subquery",
    mataKuliah: "Basis Data",
    tanggal: "24 Nov 2026",
    skor: 70,
  },
];

// ---------- Flashcard (tabel flashcard) ----------
export interface FlashcardItem {
  id: number;
  depan: string;
  belakang: string;
  hafal: boolean;
}

export interface FlashcardDeck {
  id: number;
  judul: string;
  mataKuliah: string;
  kartu: FlashcardItem[];
}

export const INITIAL_FLASHCARD_DECKS: FlashcardDeck[] = [
  {
    id: 1,
    judul: "Istilah Normalisasi DB",
    mataKuliah: "Basis Data",
    kartu: [
      {
        id: 101,
        depan: "Apa perbedaan utama antara 3NF dan BCNF?",
        belakang:
          "Pada 3NF, determinan boleh bukan superkey jika atribut di sisi kanan adalah prime attribute. Pada BCNF, setiap determinan WAJIB merupakan superkey tanpa pengecualian.",
        hafal: false,
      },
      {
        id: 102,
        depan: "Apa yang dimaksud dengan ketergantungan parsial?",
        belakang:
          "Kondisi saat atribut non-kunci hanya bergantung pada sebagian dari composite primary key (melanggar 2NF).",
        hafal: true,
      },
      {
        id: 103,
        depan: "Apa itu ketergantungan transitif?",
        belakang:
          "Kondisi saat A → B dan B → C sehingga C bergantung tidak langsung pada primary key A (melanggar 3NF).",
        hafal: true,
      },
      {
        id: 104,
        depan: "Apa tujuan utama normalisasi basis data?",
        belakang:
          "Mengurangi redundansi data dan mencegah anomali insert, update, serta delete.",
        hafal: true,
      },
    ],
  },
  {
    id: 2,
    judul: "HTTP Status Codes",
    mataKuliah: "Pemrograman Web",
    kartu: [
      {
        id: 201,
        depan: "Apa arti status HTTP 201 Created?",
        belakang:
          "Request berhasil dan menghasilkan resource baru di server (misalnya setelah POST /api/register).",
        hafal: true,
      },
      {
        id: 202,
        depan: "Kapan Laravel mengembalikan status HTTP 422?",
        belakang:
          "Unprocessable Content — ketika data request valid secara sintaks tetapi gagal validasi bisnis/form.",
        hafal: true,
      },
      {
        id: 203,
        depan: "Apa beda 401 Unauthorized dan 403 Forbidden?",
        belakang:
          "401 berarti pengguna belum terautentikasi (token tidak ada/salah); 403 berarti sudah login tetapi tidak punya hak akses.",
        hafal: true,
      },
    ],
  },
  {
    id: 3,
    judul: "Kompleksitas Big-O",
    mataKuliah: "Struktur Data",
    kartu: [
      {
        id: 301,
        depan: "Berapa kompleksitas waktu Binary Search?",
        belakang:
          "O(log n) karena setiap langkah membagi ruang pencarian menjadi dua bagian sama besar.",
        hafal: true,
      },
      {
        id: 302,
        depan: "Berapa kompleksitas rata-rata pencarian pada Hash Table?",
        belakang:
          "O(1) pada rata-rata kasus berkat fungsi hash yang memetakan key langsung ke bucket.",
        hafal: false,
      },
    ],
  },
];

