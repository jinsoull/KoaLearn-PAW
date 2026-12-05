import { getAuthToken } from "@/lib/api";
import type {
  FlashcardDeck,
  QuizHistoryItem,
  QuizQuestion,
  QuizSet,
} from "@/lib/studyData";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

async function authedFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { message?: string }).message ||
        `Gagal memproses permintaan (${res.status})`
    );
  }
  return data as T;
}

// ---------- Kuis API ----------
export async function fetchKuisList(): Promise<{
  kuis: QuizSet[];
  riwayat: QuizHistoryItem[];
}> {
  return authedFetch<{ kuis: QuizSet[]; riwayat: QuizHistoryItem[] }>("/kuis");
}

export async function createKuisApi(payload: {
  mata_kuliah: string;
  judul: string;
  soal: (Omit<QuizQuestion, "id" | "kunci"> & {
    kunci: "A" | "B" | "C" | "D";
  })[];
}): Promise<{ kuis: QuizSet }> {
  return authedFetch<{ kuis: QuizSet }>("/kuis", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateKuisApi(
  kuisId: number,
  payload: {
    mata_kuliah: string;
    judul: string;
    soal: (Omit<QuizQuestion, "id" | "kunci"> & {
      kunci: "A" | "B" | "C" | "D";
    })[];
  }
): Promise<{ kuis: QuizSet }> {
  return authedFetch<{ kuis: QuizSet }>(`/kuis/${kuisId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteKuisApi(
  kuisId: number
): Promise<{ message: string }> {
  return authedFetch<{ message: string }>(`/kuis/${kuisId}`, {
    method: "DELETE",
  });
}

export async function submitKuisApi(
  kuisId: number,
  jawaban: Record<number, "A" | "B" | "C" | "D">
): Promise<{
  skor: number;
  benar: number;
  salah: number;
  total_soal: number;
  kuis: QuizSet;
  riwayat: QuizHistoryItem;
  review: {
    soal_id: number;
    jawaban: "A" | "B" | "C" | "D" | null;
    kunci: "A" | "B" | "C" | "D";
    benar: boolean;
  }[];
}> {
  return authedFetch(`/kuis/${kuisId}/submit`, {
    method: "POST",
    body: JSON.stringify({ jawaban }),
  });
}

// ---------- Flashcard API ----------
export async function fetchFlashcardDecks(): Promise<{
  decks: FlashcardDeck[];
}> {
  return authedFetch<{ decks: FlashcardDeck[] }>("/flashcard");
}

export async function createFlashcardDeckApi(payload: {
  judul: string;
  mata_kuliah: string;
  kartu: { depan: string; belakang: string }[];
}): Promise<{ deck: FlashcardDeck }> {
  return authedFetch<{ deck: FlashcardDeck }>("/flashcard", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateFlashcardStatusApi(
  deckId: number,
  kartuId: number,
  hafal: boolean
): Promise<{ deck: FlashcardDeck }> {
  return authedFetch<{ deck: FlashcardDeck }>(`/flashcard/${deckId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ kartu_id: kartuId, hafal }),
  });
}

export async function deleteFlashcardDeckApi(
  deckId: number
): Promise<{ message: string }> {
  return authedFetch<{ message: string }>(`/flashcard/${deckId}`, {
    method: "DELETE",
  });
}

// ---------- Streak Belajar API (Fitur 10) ----------
export interface StreakApiResponse {
  streak_aktif: number;
  hari_tercapai: number;
  menit_hari_ini: number;
  minggu_ini: {
    key: string;
    label: string;
    menit: number;
    selesai: boolean;
    isToday?: boolean;
    isRest?: boolean;
    expression: "calm" | "happy" | "wink" | "alert" | "star" | "cool" | "zzz";
  }[];
}

export async function fetchStreakSummary(): Promise<StreakApiResponse> {
  return authedFetch<StreakApiResponse>("/streak");
}
