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
